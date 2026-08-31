'use client';

import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import AuthShell from '@/components/auth/AuthShell';
import {
  FormPasswordField,
  FormTextField,
  OtpInput,
  SubmitButton,
} from '@/components/ui';
import { env } from '@/config/env';
import {
  resendSignupOtp,
  signupCompany,
  signupComplete,
  signupStart,
  slugifyOrganizationName,
  verifySignupOtp,
} from '@/lib/api/auth';
import { useSlugAvailability } from '@/hooks/useSlugAvailability';

type SignupStep = 'email' | 'company' | 'otp' | 'password';
type FormState = 'idle' | 'loading' | 'error';

const RESEND_COOLDOWN_SECONDS = 60;

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');

  if (!local || !domain) {
    return email;
  }

  const visible = local.slice(0, 1);
  return `${visible}***@${domain}`;
}

export default function SignupContent() {
  const router = useRouter();
  const [step, setStep] = useState<SignupStep>('email');
  const [signupToken, setSignupToken] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const isDisabled = formState === 'loading';
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const passwordMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;
  const companySlug = slugifyOrganizationName(companyName);
  const { available: slugAvailable, isChecking: isCheckingSlug } =
    useSlugAvailability(companySlug);

  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setResendCooldown((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormState('loading');
    setErrorMessage(null);

    try {
      const response = await signupStart(email.trim());
      setSignupToken(response.signupToken);
      setStep('company');
      setFormState('idle');
    } catch (error) {
      setFormState('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to continue sign-up',
      );
    }
  }

  async function handleCompanySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormState('loading');
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const response = await signupCompany(signupToken, companyName.trim());
      setEmail(response.email);
      setStep('otp');
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMessage(`We sent a 6-digit code to ${maskEmail(response.email)}.`);
      setFormState('idle');
    } catch (error) {
      setFormState('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to continue sign-up',
      );
    }
  }

  async function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormState('loading');
    setErrorMessage(null);

    try {
      await verifySignupOtp(signupToken, otp);
      setStep('password');
      setInfoMessage(null);
      setFormState('idle');
    } catch (error) {
      setFormState('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to verify code',
      );
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0) {
      return;
    }

    setFormState('loading');
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const response = await resendSignupOtp(signupToken);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMessage(`We sent a new code to ${maskEmail(response.email)}.`);
      setFormState('idle');
    } catch (error) {
      setFormState('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to resend code',
      );
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!passwordsMatch) {
      setErrorMessage('Passwords do not match');
      setFormState('error');
      return;
    }

    setFormState('loading');
    setErrorMessage(null);

    try {
      const result = await signupComplete(signupToken, password, confirmPassword);
      router.push(`/${result.organization.slug}`);
    } catch (error) {
      setFormState('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to create account',
      );
    }
  }

  function goBack() {
    setErrorMessage(null);
    setInfoMessage(null);
    setFormState('idle');

    if (step === 'company') {
      setStep('email');
      return;
    }

    if (step === 'otp') {
      setStep('company');
      return;
    }

    if (step === 'password') {
      setStep('otp');
    }
  }

  const stepCopy = {
    email: {
      title: 'Start your organization workspace',
      subtitle: `Get your team on ${env.brandName} in minutes — one email is all we need to begin.`,
      highlight: 'Trusted by teams who want secure, reliable B2B tooling from day one.',
    },
    company: {
      title: 'What should we call your company?',
      subtitle: 'We’ll personalize your workspace and keep everything organized under one roof.',
      highlight: 'Most teams are up and running in under two minutes.',
    },
    otp: {
      title: 'Quick check — is this really you?',
      subtitle: `Enter the 6-digit code we sent to ${maskEmail(email)}. It keeps your account safe.`,
      highlight: 'Didn’t get it? Check spam, or resend a fresh code below.',
    },
    password: {
      title: 'You’re almost in',
      subtitle: 'Pick a password and your workspace opens immediately — no extra setup required.',
      highlight: 'Use at least 8 characters. Mix letters and numbers for a stronger lock.',
    },
  } as const;

  return (
    <AuthShell
      heroTitle="Your team’s command center, ready when you are."
      heroSubtitle="Spin up a secure workspace, invite your org, and ship with confidence — without the enterprise onboarding headache."
    >
      <Stack spacing={4} className="signup-panel w-full max-w-md">
        <Stack spacing={1.5}>
          <Typography
            variant="h3"
            component="h1"
            className="text-balance text-foreground"
            sx={{ fontWeight: 700, letterSpacing: '-0.03em' }}
          >
            {stepCopy[step].title}
          </Typography>
          <Typography
            variant="body1"
            className="max-w-sm text-pretty text-muted"
            sx={{ lineHeight: 1.65 }}
          >
            {stepCopy[step].subtitle}
          </Typography>
          <Typography
            variant="body2"
            className="signup-highlight max-w-sm text-pretty"
            sx={{ lineHeight: 1.6 }}
          >
            {stepCopy[step].highlight}
          </Typography>
        </Stack>

        <Box className="login-form-card p-6 md:p-7">
          <Box
            key={step}
            className="signup-step-content"
            sx={{ animation: 'signupStepIn 0.28s ease-out' }}
          >
            {step === 'email' && (
              <Box
                component="form"
                onSubmit={(event) => void handleEmailSubmit(event)}
                noValidate
              >
                <Stack spacing={2.5}>
                  <FormTextField
                    label="Work email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    disabled={isDisabled}
                    onChange={(event) => setEmail(event.target.value)}
                    startIcon={<EmailOutlinedIcon fontSize="small" />}
                    placeholder="you@company.com"
                  />

                  {formState === 'error' && errorMessage && (
                    <Alert severity="error" role="alert" aria-live="polite">
                      {errorMessage}
                    </Alert>
                  )}

                  <SubmitButton
                    label="Get started"
                    type="submit"
                    loading={formState === 'loading'}
                  />
                </Stack>
              </Box>
            )}

            {step === 'company' && (
              <Box
                component="form"
                onSubmit={(event) => void handleCompanySubmit(event)}
                noValidate
              >
                <Stack spacing={2.5}>
                  <FormTextField
                    label="Company name"
                    autoComplete="organization"
                    required
                    value={companyName}
                    disabled={isDisabled}
                    onChange={(event) => setCompanyName(event.target.value)}
                    startIcon={<BusinessOutlinedIcon fontSize="small" />}
                    placeholder="Acme Corporation"
                  />

                  {companySlug.length >= 3 ? (
                    <Alert
                      severity={
                        slugAvailable
                          ? 'success'
                          : slugAvailable === false
                            ? 'warning'
                            : 'info'
                      }
                    >
                      {isCheckingSlug
                        ? 'Checking workspace URL…'
                        : slugAvailable
                          ? `Your workspace URL will be /${companySlug}`
                          : slugAvailable === false
                            ? `/${companySlug} is taken — we'll assign a similar URL at signup`
                            : `Workspace URL preview: /${companySlug}`}
                    </Alert>
                  ) : null}

                  {formState === 'error' && errorMessage && (
                    <Alert severity="error" role="alert" aria-live="polite">
                      {errorMessage}
                    </Alert>
                  )}

                  <SubmitButton
                    label="Set up my workspace"
                    type="submit"
                    loading={formState === 'loading'}
                  />

                  <Button
                    type="button"
                    variant="text"
                    onClick={goBack}
                    disabled={isDisabled}
                    startIcon={<ArrowBackOutlinedIcon fontSize="small" />}
                    className="normal-case text-muted"
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    Back
                  </Button>
                </Stack>
              </Box>
            )}

            {step === 'otp' && (
              <Box
                component="form"
                onSubmit={(event) => void handleOtpSubmit(event)}
                noValidate
              >
                <Stack spacing={2.5}>
                  <Box className="signup-otp-badge">
                    <MailOutlineOutlinedIcon fontSize="small" />
                  </Box>

                  <OtpInput value={otp} onChange={setOtp} disabled={isDisabled} />

                  {infoMessage && (
                    <Alert severity="info" aria-live="polite">
                      {infoMessage}
                    </Alert>
                  )}

                  {formState === 'error' && errorMessage && (
                    <Alert severity="error" role="alert" aria-live="polite">
                      {errorMessage}
                    </Alert>
                  )}

                  <SubmitButton
                    label="Verify and continue"
                    type="submit"
                    loading={formState === 'loading'}
                    disabled={otp.length < 6}
                  />

                  <Stack
                    direction="row"
                    sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <Button
                      type="button"
                      variant="text"
                      onClick={goBack}
                      disabled={isDisabled}
                      startIcon={<ArrowBackOutlinedIcon fontSize="small" />}
                      className="normal-case text-muted"
                    >
                      Back
                    </Button>
                    <Button
                      type="button"
                      variant="text"
                      onClick={() => void handleResendOtp()}
                      disabled={isDisabled || resendCooldown > 0}
                      className="normal-case font-semibold text-primary"
                    >
                      {resendCooldown > 0
                        ? `Resend in ${resendCooldown}s`
                        : 'Resend code'}
                    </Button>
                  </Stack>
                </Stack>
              </Box>
            )}

            {step === 'password' && (
              <Box
                component="form"
                onSubmit={(event) => void handlePasswordSubmit(event)}
                noValidate
              >
                <Stack spacing={2.5}>
                  <FormPasswordField
                    label="Password"
                    autoComplete="new-password"
                    required
                    value={password}
                    disabled={isDisabled}
                    onChange={(event) => setPassword(event.target.value)}
                    startIcon={<LockOutlinedIcon fontSize="small" />}
                    placeholder="At least 8 characters"
                  />
                  <FormPasswordField
                    label="Confirm password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    disabled={isDisabled}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    startIcon={<LockOutlinedIcon fontSize="small" />}
                    placeholder="Re-enter your password"
                    error={passwordMismatch}
                    helperText={
                      passwordMismatch ? 'Passwords do not match' : undefined
                    }
                  />

                  {formState === 'error' && errorMessage && (
                    <Alert severity="error" role="alert" aria-live="polite">
                      {errorMessage}
                    </Alert>
                  )}

                  <SubmitButton
                    label="Open my workspace"
                    type="submit"
                    loading={formState === 'loading'}
                    disabled={!passwordsMatch || password.length < 8}
                  />

                  <Button
                    type="button"
                    variant="text"
                    onClick={goBack}
                    disabled={isDisabled}
                    startIcon={<ArrowBackOutlinedIcon fontSize="small" />}
                    className="normal-case text-muted"
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    Back
                  </Button>
                </Stack>
              </Box>
            )}
          </Box>
        </Box>

        <Typography variant="body2" className="text-muted">
          Already have an account?{' '}
          <Link component={NextLink} href="/login" underline="hover">
            Sign in
          </Link>
        </Typography>
      </Stack>
    </AuthShell>
  );
}

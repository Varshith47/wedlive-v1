type MailError = { status?: number; code?: string; message: string };
export function mailError(error: MailError) {
  if (
    error.code === "over_email_send_rate_limit" ||
    /email rate limit exceeded/i.test(error.message)
  )
    return {
      wait: 60,
      message:
        "Email sending is temporarily limited. No email was sent by this attempt. Check your inbox and spam for an earlier message. If none arrived, wait about an hour before trying again.",
    };
  if (error.code === "email_address_invalid")
    return {
      wait: 0,
      message:
        "Check your email address. If it is correct, contact the studio administrator to check email delivery settings.",
    };
  if (error.status === 429)
    return {
      wait: 60,
      message: "Too many requests. Please wait before trying again.",
    };
  return { wait: 0, message: error.message };
}

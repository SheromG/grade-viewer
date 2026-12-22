type Failure = { status: number; details: string; serviceAccountEmail: string }

export function describeSheetsError({ status, details, serviceAccountEmail }: Failure) {
  if (/SERVICE_DISABLED|has not been used/.test(details)) {
    return 'The Google Sheets API is not turned on in your Google Cloud project.'
  }
  if (/not supported for this document/.test(details)) {
    return 'This is still an Excel file. Open it in Google Sheets, choose File > Save as Google Sheets, and use the link of the new copy.'
  }
  switch (status) {
    case 403:
      return `Share this sheet with ${serviceAccountEmail}.`
    case 404:
      return 'Google cannot find this sheet. Check the link in .env.'
    case 429:
      return 'Google is receiving too many requests. Try again in a minute.'
    default:
      return `Google answered with error ${status}.`
  }
}

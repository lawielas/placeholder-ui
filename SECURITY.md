# Security policy

## Reporting a vulnerability

Please **don't open a public issue** for security problems. Report them
privately through GitHub:
[Report a vulnerability](https://github.com/lawielas/placeholder-ui/security/advisories/new).

Include what you found, how to reproduce it and its impact. You'll get a
reply within a few days, and we'll credit you in the fix unless you'd rather
stay anonymous.

## Scope

Of particular interest:

- The studio and preview message channel (`postMessage`)
- Shareable studio links and how their values are validated
- The code generator: anything that lets crafted input execute as code in
  exported components
- Exported components themselves (for example, XSS through props)

## Supported versions

Only the latest release and the `develop` branch receive fixes.

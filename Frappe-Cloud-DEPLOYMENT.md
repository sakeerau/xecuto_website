# XECUTO on Frappe Cloud

This branch packages the React website as a Frappe v16 custom app. Frappe Cloud installs the Python app; GitHub Actions builds the Vite frontend into the app's public assets.

## Branch

Use: `frappe-cloud-deploy`

Do not add the existing Express server as a Frappe Cloud process. Frappe Cloud custom-app deployment installs Frappe apps; it does not run this repository's standalone Express service. The website contact form on this branch calls the included Frappe Python API instead.

## GitHub Actions

The workflow `.github/workflows/build-frappe-site.yml` runs on pushes to this branch and:
1. Installs the React client dependencies.
2. Builds the Vite app into `xecuto_website/public/site`.
3. Commits generated static assets back to this branch.

In GitHub, check **Actions** and confirm the workflow completes before adding the app to Frappe Cloud. The generated assets are committed so the Frappe Cloud bench can serve them from the app's `public` directory.

## Add the app to Frappe Cloud

1. Connect GitHub to Frappe Cloud and grant access to `sakeerau/xecuto-website`.
2. In the target **Private Bench Group**, choose **Apps → Add App → Add from GitHub**.
3. Select repository `sakeerau/xecuto-website`, branch `frappe-cloud-deploy`.
4. Add the app to the bench and deploy/update the bench.
5. On the intended site, open **Apps → Install App** and install `xecuto_website`.

The app declares Frappe compatibility as `>=16.0.0,<17.0.0`. Confirm the target bench runs Frappe v16.

## Contact form configuration

The contact endpoint sends enquiries through Frappe's configured outgoing email account. Set the following site configuration value to the inbox that should receive website enquiries:

```json
{
  "xecuto_contact_email": "your-inbox@example.com"
}
```

Use the Frappe Cloud site's site configuration UI/support process to set this value; do not commit email credentials or secrets to GitHub. Configure and test outgoing email before publishing the contact form.

## Domain

Attach `xecuto.com` and `www.xecuto.com` to a **dedicated Frappe Cloud site** for XECUTO, then follow the DNS records shown in that site's Domains page and enable SSL. Do not point the domain at the existing Submission Business Solutions/ERPNext site unless you explicitly want XECUTO to replace that site's public homepage.

## Important

- This branch is the Frappe Cloud deployment variant; the original `main` branch remains the standalone React + Express project.
- The current character in the homepage is a CSS placeholder. Add the approved XECUTO character artwork to the frontend before launch.
- Verify the site root, assets, contact form, mobile layout and DNS/SSL after installation.

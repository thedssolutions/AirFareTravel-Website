# AirFare Travel

AirFare Travel is a travel booking and enquiry platform with a customer website, an admin portal, and a REST API backed by MongoDB.

## Applications

| App | Location | Local URL | Purpose |
| --- | --- | --- | --- |
| Customer website | `client` | `https://airfaretravelinfo.com` | Public travel pages, customer accounts, catalog, and booking/enquiry requests |
| Admin portal | `admin` | `https://air-fare-travel-website-lyoy.vercel.app` | Manage enquiries, booking requests, customers, travel catalog, CMS content, blogs, and media |
| REST API | `server` | `http://localhost:5000/api/v1` | Authentication, application APIs, MongoDB persistence, and media management |

Customer bookings are requests for travel assistance. Staff can accept a request, set its payable amount, and collect payment through configured PayPal, Cashfree, CCAvenue, or SabPaisa accounts. Payment does not confirm supplier inventory or issue a ticket. Admins can also manage homepage promotional ads from the Website → Ads page, including publishing, scheduling rotation, and enabling or disabling individual offers.

## Requirements

- Node.js 20.9 or newer and npm
- MongoDB, local or hosted
- A Cloudinary account for image delivery and admin media uploads

Install dependencies separately in `server`, `client`, and `admin`; there is no root-level npm workspace.

## Local setup

1. Start MongoDB, then configure the environment files:

   - Copy `server/.env.example` to `server/.env`.
   - Copy `client/.env.example` to `client/.env.local`.
   - Copy `admin/.env.example` to `admin/.env.local`.

2. Configure `server/.env`:

   - Set `MONGODB_URI` to your MongoDB connection string.
   - Replace `JWT_SECRET` with a unique value of at least 32 characters.
   - To manage the admin login from the server environment, set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, and `ADMIN_PHONE` together. Keep them on the server only. Otherwise, set `ADMIN_SETUP_KEY` for one-time admin creation.
   - Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
   - Add gateway merchant credentials from `server/.env.example` for any providers you will enable. Keep all gateway secrets, `CLOUDINARY_API_SECRET`, `JWT_SECRET`, `ADMIN_SETUP_KEY`, and `ADMIN_*` credentials on the server only.

3. Configure both frontend environment files (`client/.env.local` and `admin/.env.local`):

   - Set the required `NEXT_PUBLIC_API_BASE_URL` in both files. Use `http://localhost:5000/api/v1` locally and configure the deployed API URL in each frontend's hosting environment before building. All customer, admin, enquiry, and public-content requests use this variable; enquiry requests automatically append `/enquiries`.
   - Set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` to the same cloud name used by the API.
   - No separate enquiry endpoint setting is needed.
   - The Cloudinary cloud name is public configuration; never put the API secret in a frontend env file.

4. Install dependencies in each app:

   ```sh
   cd server
   npm install
   ```

   Repeat with `client` and `admin`.

5. Run each app in a separate terminal:

   ```sh
   cd server
   npm run dev
   ```

   ```sh
   cd client
   npm run dev
   ```

   ```sh
   cd admin
   npm run dev
   ```

   The API allows the local client and admin origins on ports 3000 and 3001 by default. Update `CORS_ORIGINS` in `server/.env` when using different origins.

6. Either configure the four `ADMIN_*` values on the API server (startup creates or synchronizes the configured admin) or create the first admin at `https://air-fare-travel-website-lyoy.vercel.app/setup-admin` using the server-side `ADMIN_SETUP_KEY`.

Restart the relevant app after changing its environment file. Rebuild the Next.js apps after changing public Cloudinary settings used by their configuration.

## Images and Cloudinary

Static images from the client and admin `public/images` folders were migrated to Cloudinary; those original folders were removed. The images remaining in `client/public` have also been uploaded to `airfare-travel/client/public`, and the local copies were removed after upload verification. Client components serve these root-level assets directly from Cloudinary, so `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is required. The Next.js `/images/*` routes rewrite to the corresponding Cloudinary folders.

To upload new client public images, run `npm run media:upload-client-public` from `server`. Use `npm run media:upload-client-public -- --dry-run` to preview the number of files. This command does not delete local files.

New media uploaded through the admin media tools is stored in Cloudinary, with its public ID and URL recorded in MongoDB. Keep the API secret server-side.

Travel catalog CSV import and export use the same authenticated catalog API as manual offer editing. CSV rows include the service and a JSON `attributes` object that must match that service's fields; imports can skip or update existing service/slug pairs.

The one-time `server` script `npm run media:migrate-static` expects its original local image folders to exist. Migration has already been completed for this workspace; **do not rerun it from this cleaned tree**. If migrating a restored copy, inspect its source list with `npm run media:migrate-static -- --dry-run` first.

## Data and email

MongoDB stores admin-managed catalog, customer operations, enquiries, booking requests, CMS documents, revisions, blogs, and media metadata. Only published and visible public content is served to the customer website. The client includes built-in editorial fallback content if the API is unavailable or has no published posts.

Configure the `SMTP_*`, `MAIL_FROM`, and `MAIL_TO` settings in `server/.env` to send password-reset emails. Email delivery is unavailable until a working SMTP service is configured.

## Validation and production builds

Run commands from the corresponding app directory:

| App | Checks | Production build |
| --- | --- | --- |
| API (`server`) | `npm run check` and `npm test` | `npm run build` |
| Client (`client`) | `npx tsc --noEmit` | `npm run build` |
| Admin (`admin`) | `npx tsc --noEmit`, `npm test`, and `npm run lint` | `npm run build` |

## Production checklist

- Use a hosted MongoDB connection and a unique, secure `JWT_SECRET`.
- Keep admin credentials and `ADMIN_SETUP_KEY` in the API environment only; never expose them to either frontend.
- Set exact production frontend origins in `CORS_ORIGINS`.
- Configure `PUBLIC_API_URL`, each app's `NEXT_PUBLIC_API_BASE_URL`, and Cloudinary cloud names for the deployment.
- Keep Cloudinary API credentials and SMTP credentials only in the API environment.
- Configure SMTP if password resets or email notifications are required.
- Build and deploy the API, client, and admin apps independently.

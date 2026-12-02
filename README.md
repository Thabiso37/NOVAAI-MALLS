# NOVAAI MALLS

NOVAAI MALLS is a digital shopping platform for independent sellers. Vaal on Mall and Botshabelo on Mall are NOVAAI digital destinations, not physical shopping centres.

**Project separation:** NOVAAI MALLS is separate from NOVAAI MARKET, with its own repository, Supabase project, storage and administration.

## Customer experience
- Full-screen Mall TV with a rotating set of visual scenes.
- Two digital shopping destinations: Vaal on Mall and Botshabelo on Mall.
- Live storefront and product directories populated from the NOVAAI MALLS Supabase project.
- Seller registration, sign-in, storefront submission and product submission.
- Public shoppers see only approved storefronts and products.

## Seller review
New storefronts and product listings are submitted as pending and must be reviewed by an authorised administrator before they appear publicly. No sample stores, sample products or fabricated seller inventory are included.

## Administration
The private administration page is available at `admin.html`. Access is restricted to accounts explicitly granted administrator access in the NOVAAI MALLS database. The admin interface manages destinations, storefronts and product approval.

## Technology
The customer-facing app is built with HTML, CSS and JavaScript and uses the NOVAAI MALLS Supabase project for authentication, database records and seller-uploaded assets. The browser uses only the project's public publishable key; privileged operations are protected by database permissions and row-level security.

## Local preview
Serve the repository root with a local web server and open `index.html`. An internet connection is required for Supabase services and the externally hosted Supabase JavaScript client.

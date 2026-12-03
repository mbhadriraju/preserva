# Preserva

Preserva is a one-page product concept and pilot waitlist built on Next.js. Its enclosure viewer uses the two STL exports from the supplied Preserva Hardware MVP CAD archive.

## Run locally

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Waitlist email

Copy `.env.example` to `.env.local` and set the SMTP host, port, username, and password. Set `SMTP_FROM` to your provider’s verified sender if it differs from the SMTP username. The server uses implicit TLS on port 465 and requires STARTTLS on other ports.

The Node.js route sends each signup to both team inboxes with the visitor’s address set as Reply-To. Use a Node.js host that can reach your SMTP provider.

# Cinema Ticket Booking — Design Brainstorm

## Three stylistic approaches

### Theme Name: Velvet Marquee
Very dark cinema-lounge atmosphere with warm marquee amber, cream type, and theatrical red accents. It feels premium, tactile, and made for a night out.

**Probability:** 0.04

### Theme Name: Afterglow Circuit
A sharp, nocturnal interface built around midnight blue, electric cyan, and hot coral. It feels fast, digital, and optimized for last-minute bookings.

**Probability:** 0.02

### Theme Name: Paper Ticket Society
A light editorial system inspired by collectible paper tickets, festival programs, and film photography. It feels curated, cultured, and intentionally human.

**Probability:** 0.07

## Selected approach: Velvet Marquee

### Design Movement
Contemporary neo-noir editorial, borrowing the intimacy of independent cinema lobbies and the visual language of analog marquee signage.

### Core Principles
- Create a strong cinematic hierarchy: title, mood, metadata, and action should read like a poster.
- Use asymmetry and edge-to-edge crops instead of generic centered marketing blocks.
- Layer soft grain, warm light, and deep shadows to give the interface physical atmosphere.
- Make every selection feel like a physical ticketing ritual: decisive, legible, and rewarding.

### Color Philosophy
The foundation is near-black graphite rather than pure black so warm light can bloom without looking synthetic. A signature amber acts as the marquee bulb: it highlights actions, selected seats, and key moments. Muted bone and smoke grey keep long reading sessions comfortable, while a restrained vermilion signals booked or unavailable inventory.

### Layout Paradigm
Use a left-anchored editorial rail and wide content fields. Hero content sits offset over a poster-like visual field; catalogs use uneven card proportions and a horizontal spotlight strip; transactional pages use a split stage with content on the left and a sticky receipt panel on the right.

### Signature Elements
- Hairline amber rules with tiny ticket-stub perforation details.
- Soft spotlight halos behind key headings and the screen indicator.
- Ticket-shaped summary cards with a clipped corner and perforated divider.

### Interaction Philosophy
Interactions should feel immediate and tactile. Cards lift slightly with a warm edge light, buttons compress on press, and seat selection uses a clear color transition rather than an ambiguous glow. Every error remains calm and specific so the booking flow never feels punitive.

### Animation
Use 160–240ms ease-out transitions for hover, focus, and selection. Stagger catalog entrances by 45ms. Let hero light drift subtly with a slow opacity/transform loop, but respect reduced motion. Confirmation modal enters at scale 0.97 with opacity and exits quickly; never animate layout dimensions.

### Typography System
Use Space Grotesk for display and navigation, with DM Sans for body copy and form fields. Display headings are tight, heavy, and often sentence case; supporting metadata is small, tracked, and uppercase. Prices use tabular numerals where available.

### Brand Essence
A night-out booking desk for people who choose the film before they choose the seat — curated, confident, and calmer than the usual ticketing rush.

**Personality:** theatrical, precise, inviting.

### Brand Voice
Headlines are concise and evocative. CTAs are direct, never generic. Microcopy is reassuring and operational.

- “Tonight’s stories, selected for the big screen.”
- “Choose your view. We’ll keep the lights low.”

### Wordmark & Logo
A bold ticket-stub monogram shaped like a split marquee beam: two offset vertical bars with a small punched circle, suggesting both a film frame and a perforated ticket. The mark is used without text in the header and favicon.

### Signature Brand Color
Marquee Amber — `#F4B942`, a warm sodium-vapor gold that owns the brand without becoming loud.

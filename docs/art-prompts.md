# Realistic art for the cards: what to make and how

The reference cards look real because their art is **AI-made pictures and videos**, not code.
Code (SVG/CSS) can only draw "illustration" style. To look real, we need image and video files.
Make them with an AI tool, then send them; the cards will use them instead of the drawn art.

## Tools (pick one for pictures, one for video)

- Pictures: Midjourney, ChatGPT (image), Google Gemini (image), Leonardo, Ideogram
- Video (a picture that moves): Kling, Runway, Google Veo, Luma, Pika. Start from the picture you made ("image to video").
- Use a plan whose terms allow **commercial use**, and never ask for another brand's design, logo or watermark.

## Rules for every file

- Portrait **9:16**, at least **1080 × 1920**. Square **1:1** for small objects.
- **No text, no letters, no logos, no watermark** in the picture. We write names and dates on top.
- Leave the **middle-bottom third calm and plain** (that is where the names go), unless it says otherwise.
- Objects marked *transparent* need a **transparent PNG** (remove the background with remove.bg or the tool's own option).
- Videos: **MP4, 5–8 seconds, no sound**, under 6 MB. A loop video must start and end on the same frame.

---

## 1. Save the Date: Qufl (lock and key)

| File | Type | Prompt |
|---|---|---|
| `qufl/lock.webp` | picture 9:16 | Photorealistic top-down view of an ornate antique gold escutcheon with a keyhole, baroque scrolls and acanthus leaves in relief, mounted on warm ivory textured cotton paper, soft window light from the top left, gentle shadow, luxury wedding stationery, centered in the upper half, lots of empty paper below, no text |
| `qufl/key.png` | transparent 1:1 | Photorealistic antique brass skeleton key with a trefoil bow and fine engraving, lying flat, soft studio light, isolated on a plain background |
| `qufl/unlock.mp4` | video 9:16, 5 s | (start from `lock.webp`) The antique key slides into the keyhole, turns slowly, and warm golden light glows out of the keyhole and fills the frame, camera still |
| `qufl/hall.webp` | picture 9:16 | Dreamy painted-realism interior of a grand cream marble hall with tall arches and Corinthian columns, a large crystal chandelier with lit candles hanging in the upper centre, soft hazy light, pale ivory, champagne and beige tones, very soft focus at the edges, calm empty lower half, no people, no text |
| `qufl/hall-loop.mp4` | loop video 9:16, 6 s | (start from `hall.webp`) Candle flames flicker gently, crystals sparkle slightly, the chandelier sways a tiny bit, camera still, seamless loop |

## 2. Gulzaar (rose garden)

| File | Type | Prompt |
|---|---|---|
| `gulzaar/doors.webp` | picture 9:16 | Photorealistic pair of tall arched wooden garden doors painted soft sage green, carved floral vine relief, closed, set in a cream stone arch, climbing pink roses around the frame, soft morning light, front view, symmetrical, no text |
| `gulzaar/doors-open.mp4` | video 9:16, 5 s | (start from `doors.webp`) The two doors swing open towards the viewer, revealing bright soft sunlight and a blurred rose garden behind, a few rose petals drift out, camera slowly moves forward |
| `gulzaar/garden.webp` | picture 9:16 | Romantic painted-realism rose garden terrace at golden hour, white stone balustrade, a tiered marble fountain in the centre, tall cypress trees, blush pink and peach roses, a path scattered with petals leading to the fountain, soft peach sky, upper half calm and empty, no people, no text |
| `gulzaar/garden-loop.mp4` | loop video 9:16, 6 s | (start from `garden.webp`) Fountain water flows, a few petals fall, leaves move slightly in the breeze, camera still, seamless loop |
| `gulzaar/lantern.png` | transparent 1:1 | Photorealistic antique brass Mughal lantern with warm glowing candle inside, small cluster of pink roses tied at the top, hanging from a fine chain |
| `gulzaar/roses.png` | transparent 16:9 | Photorealistic spray of blush pink, peach and cream garden roses with green leaves, arranged in a horizontal garland, soft light |
| `gulzaar/mayun.png` | transparent 1:1 | Photorealistic brass bowl of turmeric paste surrounded by marigold flowers and a small diya, Pakistani mayun ceremony still life, soft light |
| `gulzaar/mehndi.png` | transparent 1:1 | Photorealistic henna cones on a brass tray with green leaves, rose petals and small glass bangles, still life, soft light |
| `gulzaar/nikah.png` | transparent 1:1 | Photorealistic carved wooden Quran stand (rehal) with a folded red and gold cloth, two gold rings and white jasmine, still life, soft light |
| `gulzaar/baraat.png` | transparent 1:1 | Photorealistic miniature decorated wedding doli (palanquin) with red and gold fabric, flower garlands and tassels, soft light |
| `gulzaar/walima.png` | transparent 1:1 | Photorealistic elegant dinner table detail with a small crystal chandelier above, white roses, gold cutlery and candles, soft light |

## Sending the files

Put them in a Google Drive (or WhatsApp them), named exactly as above. They will be added to the site under
`public/designs/...`, and the card will use them, keeping the drawn version only as a fallback while they load.

---

## Homepage (banner and design mockups)

Make these in the same chat so they share one look. Send them in the chat; I will place them.

**1. `hero-silk`: banner background (wide 16:9, about 2400 × 1350)**
```
Top-down photograph of softly draped ivory silk fabric with a few scattered blush-pink rose petals, white jasmine buds and a loose thin gold satin ribbon, soft warm window light with gentle leaf shadows, airy, bright, lots of empty calm space in the centre, no text, no people, wide 16:9
```

**2. `hand-phone`: a hand holding a phone with a blank screen (portrait 4:5)**
```
Photograph of a woman's hand with delicate bridal mehndi holding a modern black smartphone upright, the screen is plain solid bright green (for replacing later), soft blurred background of ivory silk and jasmine flowers, warm natural light, shallow depth of field, no text, portrait 4:5
```
The green screen lets me put each design inside the phone. One picture is enough; three or four with different backgrounds (rose petals, gold ribbon, marble) look even better.

**3. `whatsapp-scene`: phone on a table (square)**
```
Photograph of a smartphone lying on a cream marble table next to a small brass diya, a few rose petals and a folded silk dupatta, screen plain solid bright green, soft morning light, no text, square
```

---

## Gulzaar: curtains after the doors

Three separate pictures with a transparent background, made in one chat so they match. After the doors open, the two side curtains slide apart and the valance stays on top, framing the names and the garden.

**1. `curtain-left` (tall portrait 1:3, about 900 × 2700, transparent PNG)**
```
Photorealistic heavy ivory silk curtain hanging straight down in soft deep folds, gathered at the bottom-right with a cream tassel tie-back, warm soft light from the right, subtle sheen, pale ivory and champagne tones, isolated on a transparent background, full length, no rod, no text, PNG
```

**2. `curtain-right`**: the same picture flipped left to right (any photo app can flip it), or the same prompt with "gathered at the bottom-left ... light from the left".

**3. `curtain-top` (wide 3:1, about 2400 × 800, transparent PNG)**
```
Photorealistic ivory silk swag valance with three soft draped scallops and small cream tassels hanging between them, champagne gold trim along the edge, soft warm light, isolated on a transparent background, no rod, no wall, no text, PNG
```

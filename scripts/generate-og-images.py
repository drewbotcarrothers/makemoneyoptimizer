#!/usr/bin/env python3
"""
Generate global 1200x630 PNG Open Graph / Google Discover images for Make Money Optimizer.
"""
import os
import textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
OG_DIR = os.path.join(PUBLIC, "og")
os.makedirs(OG_DIR, exist_ok=True)

FONT_SERIF_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_SANS_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BEAVER_PATH = os.path.join(PUBLIC, "beaver-header@2x.png")

W, H = 1200, 630


def lerp_color(c1, c2, t):
    return tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))


def make_gradient(c_top_left, c_bottom_right):
    img = Image.new("RGB", (W, H))
    px = img.load()
    for y in range(H):
        ty = y / (H - 1)
        for x in range(W):
            tx = x / (W - 1)
            t = 0.55 * tx + 0.45 * ty
            px[x, y] = lerp_color(c_top_left, c_bottom_right, t)
    return img


def render_card(out_path, badge, title, subtitle, accent=(34, 155, 118)):
    img = make_gradient((13, 55, 44), (15, 108, 98))
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    od.ellipse((860, -90, 1300, 350), fill=(accent[0], accent[1], accent[2], 62))
    od.ellipse((-110, 390, 340, 840), fill=(13, 148, 136, 52))
    od.rectangle((0, 0, W, 10), fill=(125, 211, 180, 255))
    od.rounded_rectangle(
        (56, 48, W - 56, H - 48),
        radius=26,
        fill=(10, 38, 31, 95),
        outline=(125, 211, 180, 90),
        width=2,
    )

    img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
    draw = ImageDraw.Draw(img)

    f_badge = ImageFont.truetype(FONT_SANS_BOLD, 24)
    f_title = ImageFont.truetype(FONT_SERIF_BOLD, 54)
    f_sub = ImageFont.truetype(FONT_SANS, 28)
    f_brand = ImageFont.truetype(FONT_SANS_BOLD, 26)
    f_domain = ImageFont.truetype(FONT_SANS, 23)

    left = 104
    badge_text = badge.upper()
    bbox = draw.textbbox((0, 0), badge_text, font=f_badge)
    bw = bbox[2] - bbox[0]
    bh = bbox[3] - bbox[1]
    pad_x, pad_y = 22, 11
    draw.rounded_rectangle(
        (left, 96, left + bw + pad_x * 2, 96 + bh + pad_y * 2),
        radius=999,
        fill=(22, 124, 94),
        outline=(125, 211, 180),
        width=2,
    )
    draw.text((left + pad_x, 96 + pad_y - 2), badge_text, font=f_badge, fill=(236, 253, 245))

    wrapped_title = textwrap.wrap(title, width=29)[:3]
    y = 178
    for line in wrapped_title:
        draw.text((left, y), line, font=f_title, fill=(248, 250, 252))
        y += 68

    y += 14
    wrapped_sub = textwrap.wrap(subtitle, width=54)[:2]
    for line in wrapped_sub:
        draw.text((left, y), line, font=f_sub, fill=(182, 235, 218))
        y += 38

    draw.line((left, H - 134, W - left, H - 134), fill=(52, 138, 114), width=2)

    text_x = left
    if os.path.exists(BEAVER_PATH):
        beaver = Image.open(BEAVER_PATH).convert("RGBA")
        beaver.thumbnail((64, 64), Image.LANCZOS)
        img.paste(beaver, (left, H - 118), beaver)
        text_x = left + 80

    draw.text((text_x, H - 114), "Make Money Optimizer", font=f_brand, fill=(236, 253, 245))
    draw.text((text_x, H - 80), "makemoneyoptimizer.com  •  Street-Tested Side Hustle Playbooks", font=f_domain, fill=(153, 214, 194))

    img.save(out_path, format="PNG", optimize=True)


CARDS = [
    (
        os.path.join(PUBLIC, "og-default.png"),
        "Field Playbooks",
        "Make Money Optimizer",
        "Street-tested side hustle playbooks distilled from Reddit, YouTube breakdowns, and real pay math.",
    ),
    (
        os.path.join(OG_DIR, "cat-gig-apps.png"),
        "Gig & Delivery Apps",
        "Gig App Side Hustle Playbooks",
        "Real driver tactics, offer filters, peak-hour schedules, and take-home math for DoorDash, Uber & Instacart.",
    ),
    (
        os.path.join(OG_DIR, "cat-local-services.png"),
        "Local & Home Services",
        "Local Service Side Hustle Playbooks",
        "House cleaning, dog walking, lawn care, snow removal, and handyman tips straight from active operators.",
    ),
    (
        os.path.join(OG_DIR, "cat-freelancing.png"),
        "Online Freelancing",
        "Online Freelancing Field Playbooks",
        "Writing, bookkeeping, VA, tutoring, video editing, and web design playbooks built from real freelancers.",
    ),
    (
        os.path.join(OG_DIR, "cat-reselling-ecommerce.png"),
        "Reselling & Ecommerce",
        "Flipping & Reselling Playbooks",
        "Facebook Marketplace, eBay, furniture flipping, and ecommerce tactics from active high-margin resellers.",
    ),
    (
        os.path.join(OG_DIR, "cat-digital-products.png"),
        "Digital Products",
        "Digital Product Side Hustle Playbooks",
        "Etsy printables, Notion templates, spreadsheets, and KDP playbooks focused on niches that actually convert.",
    ),
    (
        os.path.join(OG_DIR, "cat-content-creators.png"),
        "Content Creators",
        "Creator & Media Side Hustle Playbooks",
        "UGC, YouTube, Amazon Influencer, TikTok Shop, and newsletter strategies distilled from real creators.",
    ),
    (
        os.path.join(OG_DIR, "cat-marketing-sales.png"),
        "Marketing & Sales",
        "Marketing & Sales Side Hustle Playbooks",
        "Social media management, local SEO, paid ads, and email retention playbooks for solo operators.",
    ),
    (
        os.path.join(OG_DIR, "cat-tech-ai.png"),
        "Tech & AI",
        "Tech & AI Side Hustle Playbooks",
        "AI workflow automation, data annotation, paid research studies, micro-SaaS, and website care playbooks.",
    ),
    (
        os.path.join(OG_DIR, "cat-asset-rentals.png"),
        "Asset Rentals",
        "Asset & Space Rental Playbooks",
        "Airbnb co-hosting, Turo car sharing, storage & parking rentals, equipment rentals, and vending machines.",
    ),
    (
        os.path.join(OG_DIR, "tool-hub.png"),
        "Free Calculators",
        "Side Hustle Calculators & Tools",
        "Estimate real gig hourly pay, set profitable freelance rates, and match the best side hustle in 60 seconds.",
    ),
    (
        os.path.join(OG_DIR, "tool-gig-wage.png"),
        "Free Calculator",
        "Gig Driver Real Hourly Wage Calculator",
        "See what DoorDash, Uber Eats, Instacart, or Uber really pay per hour after fuel, wear, and taxes.",
    ),
    (
        os.path.join(OG_DIR, "tool-freelance-rate.png"),
        "Free Calculator",
        "Freelance Hourly Rate Calculator",
        "Work backwards from your target take-home income after taxes, overhead, admin time, and weeks off.",
    ),
    (
        os.path.join(OG_DIR, "tool-matcher.png"),
        "60-Second Quiz",
        "Side Hustle Matcher Quiz",
        "Match your weekly hours, startup budget, vehicle, and skills to the highest-upside side hustles.",
    ),
    (
        os.path.join(OG_DIR, "tool-income-calculator.png"),
        "Regional Tool · Canada",
        "Canadian Side Hustle Tax Calculator",
        "Estimate federal and provincial tax, CPP/QPP, and CRA mileage deductions in CAD.",
    ),
    (
        os.path.join(OG_DIR, "tool-gst-hst.png"),
        "Regional Tool · Canada",
        "GST/HST $30,000 Threshold Calculator",
        "Check the CRA rolling 4-quarter small-supplier rule, registration deadline, and provincial rates.",
    ),
    (
        os.path.join(OG_DIR, "tax-checklist.png"),
        "Regional Tool · Canada",
        "Canadian Side Hustle Tax Checklist",
        "Printable CRA checklist covering Form T2125, deductions, GST/HST, and key filing dates.",
    ),
    (
        os.path.join(OG_DIR, "take-home-ticket.png"),
        "Real Net Pay",
        "The Take-Home Ticket: Hustles Compared",
        "Gross pay is never what you keep. Side-by-side side-hustle net pay after fees, wear, and taxes.",
    ),
]

for path, badge, title, subtitle in CARDS:
    render_card(path, badge, title, subtitle)

# Remove obsolete old category PNGs
for old in ("cat-online-freelancing.png", "cat-content-creation.png", "cat-marketing-for-hire.png", "cat-tech-ai-assets.png", "cat-taxes-money.png"):
    p = os.path.join(OG_DIR, old)
    if os.path.exists(p):
        os.remove(p)

print(f"Generated {len(CARDS)} global 1200x630 PNG OG images.")

#!/usr/bin/env python3
"""
Generate 1200x630 PNG Open Graph / Google Discover images for Make Money Optimizer.
Replaces the unsupported /og-default.svg with valid raster PNGs for the default site card,
all 9 categories, and interactive tool / hub pages.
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

    # Soft geometric circles for depth
    od.ellipse((860, -90, 1300, 350), fill=(accent[0], accent[1], accent[2], 62))
    od.ellipse((-110, 390, 340, 840), fill=(13, 148, 136, 52))
    # Subtle top accent bar
    od.rectangle((0, 0, W, 10), fill=(125, 211, 180, 255))
    # Subtle card frame inset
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
    f_title = ImageFont.truetype(FONT_SERIF_BOLD, 56)
    f_sub = ImageFont.truetype(FONT_SANS, 28)
    f_brand = ImageFont.truetype(FONT_SANS_BOLD, 26)
    f_domain = ImageFont.truetype(FONT_SANS, 23)

    left = 104
    # Badge pill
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

    # Title (wrapped up to 2-3 lines)
    wrapped_title = textwrap.wrap(title, width=28)[:3]
    y = 178
    for line in wrapped_title:
        draw.text((left, y), line, font=f_title, fill=(248, 250, 252))
        y += 70

    # Subtitle
    y += 14
    wrapped_sub = textwrap.wrap(subtitle, width=54)[:2]
    for line in wrapped_sub:
        draw.text((left, y), line, font=f_sub, fill=(182, 235, 218))
        y += 38

    # Divider line near footer
    draw.line((left, H - 134, W - left, H - 134), fill=(52, 138, 114), width=2)

    # Beaver mascot logo + Brand footer
    text_x = left
    if os.path.exists(BEAVER_PATH):
        beaver = Image.open(BEAVER_PATH).convert("RGBA")
        beaver.thumbnail((64, 64), Image.LANCZOS)
        img.paste(beaver, (left, H - 118), beaver)
        text_x = left + 80

    draw.text((text_x, H - 114), "Make Money Optimizer", font=f_brand, fill=(236, 253, 245))
    draw.text((text_x, H - 80), "makemoneyoptimizer.com  •  Canadian Side Hustles & Free Tools", font=f_domain, fill=(153, 214, 194))

    img.save(out_path, format="PNG", optimize=True)


CARDS = [
    (
        os.path.join(PUBLIC, "og-default.png"),
        "Canadian Side Hustles",
        "Make Money Optimizer",
        "Practical Canadian side-hustle guides, dated CAD costs, CRA rules, and free interactive calculators.",
    ),
    (
        os.path.join(OG_DIR, "cat-gig-apps.png"),
        "Gig Apps · Canada",
        "Canadian Gig & Delivery App Guides",
        "Real pay rules, Ontario & BC floors, vehicle costs, and CRA reporting for Canadian gig workers.",
    ),
    (
        os.path.join(OG_DIR, "cat-local-services.png"),
        "Local Services · Canada",
        "Local Service Side Hustles in Canada",
        "Snow removal, lawn care, dog walking, cleaning, and seasonal routes with real CAD budgets.",
    ),
    (
        os.path.join(OG_DIR, "cat-online-freelancing.png"),
        "Online Freelancing · Canada",
        "Freelance Side Hustles for Canadians",
        "Writing, design, tutoring, bookkeeping, and VA playbooks with CAD pricing and client steps.",
    ),
    (
        os.path.join(OG_DIR, "cat-digital-products.png"),
        "Digital Products · Canada",
        "Digital Product Side Hustles in Canada",
        "Printables, ebooks, and Notion templates built for Canadian sellers with platform fee math.",
    ),
    (
        os.path.join(OG_DIR, "cat-content-creation.png"),
        "Content Creation · Canada",
        "Creator & Content Side Hustles in Canada",
        "YouTube, newsletters, SEO blogging, and UGC guides with realistic CAD revenue models.",
    ),
    (
        os.path.join(OG_DIR, "cat-reselling-ecommerce.png"),
        "Reselling & Ecommerce · Canada",
        "Reselling & Online Store Guides (Canada)",
        "Etsy, Shopify, eBay, Poshmark, and Marketplace flipping with Canadian shipping and fee math.",
    ),
    (
        os.path.join(OG_DIR, "cat-marketing-for-hire.png"),
        "Marketing for Hire · Canada",
        "Marketing & Local SEO Side Hustles",
        "Social media management, Google Business Profile, and local SEO playbooks for Canadians.",
    ),
    (
        os.path.join(OG_DIR, "cat-tech-ai.png"),
        "Tech & AI · Canada",
        "Tech, Automation & AI Side Hustles",
        "No-code web design, Zapier automation, and practical AI services priced in Canadian dollars.",
    ),
    (
        os.path.join(OG_DIR, "cat-taxes-money.png"),
        "Taxes & Money · Canada",
        "Canadian Side Hustle Tax & CRA Guides",
        "Form T2125, CPP/QPP, the $30,000 GST/HST rule, and expense deductions sourced from canada.ca.",
    ),
    (
        os.path.join(OG_DIR, "tool-hub.png"),
        "Free Canadian Tools",
        "Side Hustle Calculators & Tools (Canada)",
        "Calculate real take-home pay, gig hourly wages, CRA GST/HST thresholds, and freelance rates in CAD.",
    ),
    (
        os.path.join(OG_DIR, "tool-income-calculator.png"),
        "Free Calculator · Canada",
        "Side Hustle Income & Tax Calculator",
        "Estimate gross income, CRA mileage, federal & provincial tax, CPP/QPP, and real take-home in CAD.",
    ),
    (
        os.path.join(OG_DIR, "tool-gig-wage.png"),
        "Free Calculator · Canada",
        "Gig Driver Real Hourly Wage Calculator",
        "See what DoorDash, Uber Eats, Instacart, or Uber really pay per hour after fuel, km wear, CPP & tax.",
    ),
    (
        os.path.join(OG_DIR, "tool-gst-hst.png"),
        "Free CRA Tool · Canada",
        "GST/HST $30,000 Threshold Calculator",
        "Check the CRA rolling 4-quarter small-supplier rule, registration deadline, and provincial tax rates.",
    ),
    (
        os.path.join(OG_DIR, "tool-freelance-rate.png"),
        "Free Calculator · Canada",
        "Canadian Freelance Hourly Rate Calculator",
        "Work backwards from your target take-home pay after federal/provincial tax, CPP/QPP, and time off.",
    ),
    (
        os.path.join(OG_DIR, "tool-matcher.png"),
        "Interactive Quiz · Canada",
        "60-Second Canadian Side Hustle Matcher",
        "Match your hours, startup budget, vehicle, and skills to practical Canadian side-hustle guides.",
    ),
    (
        os.path.join(OG_DIR, "tax-checklist.png"),
        "Free Printable PDF · Canada",
        "Canadian Side Hustle Tax Checklist",
        "CRA T2125, deductions, $30,000 GST/HST threshold, CPP, and key filing dates in one printable sheet.",
    ),
    (
        os.path.join(OG_DIR, "take-home-ticket.png"),
        "Real Net Pay · Canada",
        "The Take-Home Ticket: Hustles Compared",
        "Gross pay is not what you keep. Side-by-side Canadian side-hustle take-home pay after fees & tax.",
    ),
]

for path, badge, title, subtitle in CARDS:
    render_card(path, badge, title, subtitle)

print(f"Generated {len(CARDS)} crisp 1200x630 PNG OG images.")

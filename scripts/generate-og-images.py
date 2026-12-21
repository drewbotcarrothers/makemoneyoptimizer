#!/usr/bin/env python3
"""
Generate 1200x630 PNG Open Graph / Google Discover cards for Make Money Optimizer:
- Every published article in src/content/articles/ (auto-extracting StreetVerdict metrics,
  OperatorTips count, RealityTraps count, and CommunitySources count)
- All 9 global category hubs
- Core global tools, Take-Home Ticket, and default site OG card

Rendered at 2x (2400x1260) and downsampled with LANCZOS for crisp typography and curves.
"""
import glob
import os
import re
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
OG_DIR = os.path.join(PUBLIC, "og")
ARTICLES_DIR = os.path.join(ROOT, "src", "content", "articles")
os.makedirs(OG_DIR, exist_ok=True)

FONT_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
FONT_MONO = "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf"
BEAVER_PATH = os.path.join(PUBLIC, "beaver-header@2x.png")

SCALE = 2
W, H = 1200 * SCALE, 630 * SCALE


CATEGORY_META = {
    "gig-apps": {
        "name": "Gig & Delivery Apps",
        "bg_a": (10, 42, 37),
        "bg_b": (14, 78, 72),
        "accent": (52, 211, 153),
        "pill_bg": (18, 96, 77),
    },
    "local-services": {
        "name": "Local & Home Services",
        "bg_a": (12, 46, 34),
        "bg_b": (20, 88, 63),
        "accent": (74, 222, 128),
        "pill_bg": (22, 101, 68),
    },
    "freelancing": {
        "name": "Online Freelancing",
        "bg_a": (15, 36, 54),
        "bg_b": (20, 72, 92),
        "accent": (56, 189, 248),
        "pill_bg": (20, 84, 112),
    },
    "reselling-ecommerce": {
        "name": "Reselling & Ecommerce",
        "bg_a": (28, 37, 46),
        "bg_b": (19, 78, 74),
        "accent": (251, 191, 36),
        "pill_bg": (45, 76, 70),
    },
    "digital-products": {
        "name": "Digital Products",
        "bg_a": (23, 35, 58),
        "bg_b": (32, 66, 98),
        "accent": (129, 140, 248),
        "pill_bg": (42, 68, 114),
    },
    "content-creators": {
        "name": "Content Creators",
        "bg_a": (36, 26, 52),
        "bg_b": (28, 68, 78),
        "accent": (244, 114, 182),
        "pill_bg": (64, 52, 92),
    },
    "marketing-sales": {
        "name": "Marketing & Sales",
        "bg_a": (15, 42, 48),
        "bg_b": (24, 86, 82),
        "accent": (45, 212, 191),
        "pill_bg": (20, 92, 92),
    },
    "tech-ai": {
        "name": "Tech & AI",
        "bg_a": (13, 31, 48),
        "bg_b": (19, 64, 88),
        "accent": (94, 234, 212),
        "pill_bg": (20, 76, 102),
    },
    "asset-rentals": {
        "name": "Asset Rentals",
        "bg_a": (20, 44, 38),
        "bg_b": (38, 78, 62),
        "accent": (163, 230, 53),
        "pill_bg": (38, 86, 62),
    },
}

DEFAULT_THEME = {
    "bg_a": (11, 44, 36),
    "bg_b": (15, 84, 74),
    "accent": (52, 211, 153),
    "pill_bg": (18, 98, 78),
}


def s(v):
    return int(round(v * SCALE))


def lerp_color(c1, c2, t):
    return tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))


def make_gradient(c_tl, c_br):
    # Compute at 1/4 res and upscale smoothly for instant execution
    sw, sh = 300, 158
    small = Image.new("RGB", (sw, sh))
    px = small.load()
    for y in range(sh):
        ty = y / (sh - 1)
        for x in range(sw):
            tx = x / (sw - 1)
            t = 0.55 * tx + 0.45 * ty
            px[x, y] = lerp_color(c_tl, c_br, t)
    return small.resize((W, H), Image.BILINEAR)


def wrap_pixels(draw, text, font, max_w, max_lines=3):
    words = text.split()
    if not words:
        return []
    lines = []
    cur = words[0]
    for w in words[1:]:
        cand = f"{cur} {w}"
        if draw.textlength(cand, font=font) <= max_w:
            cur = cand
        else:
            lines.append(cur)
            cur = w
            if len(lines) == max_lines - 1:
                break
    remaining = words[len(" ".join(lines + [cur]).split()):]
    if remaining:
        rest = " ".join([cur] + remaining)
        while draw.textlength(rest + "...", font=font) > max_w and len(rest) > 4:
            rest = rest.rsplit(" ", 1)[0] if " " in rest else rest[:-1]
        lines.append(rest.rstrip(" ,;:-") + "...")
    else:
        lines.append(cur)
    return lines[:max_lines]


def fit_headline(draw, text, max_w, max_lines=2, start_size=50, min_size=36, prefer_colon_split=False):
    for size in range(start_size, min_size - 1, -2):
        font = ImageFont.truetype(FONT_BOLD, s(size))
        # Prefer splitting naturally at ":" if both halves fit cleanly on 1 line each
        if prefer_colon_split and max_lines == 2 and ":" in text:
            head, tail = [p.strip() for p in text.split(":", 1)]
            l1 = f"{head}:"
            l2 = tail
            if draw.textlength(l1, font=font) <= max_w and draw.textlength(l2, font=font) <= max_w:
                return font, [l1, l2], size
        words = text.split()
        lines = []
        cur = words[0]
        ok = True
        for w in words[1:]:
            cand = f"{cur} {w}"
            if draw.textlength(cand, font=font) <= max_w:
                cur = cand
            else:
                lines.append(cur)
                cur = w
                if len(lines) >= max_lines:
                    ok = False
                    break
        if ok:
            lines.append(cur)
            # Avoid ugly 1-word orphan on line 2 when we can rebalance cleanly
            if len(lines) == 2 and len(lines[1].split()) == 1 and len(lines[0].split()) >= 4:
                w0 = lines[0].split()
                cand1 = " ".join(w0[:-1])
                cand2 = f"{w0[-1]} {lines[1]}"
                if draw.textlength(cand1, font=font) <= max_w and draw.textlength(cand2, font=font) <= max_w:
                    lines = [cand1, cand2]
            if len(lines) <= max_lines and all(draw.textlength(l, font=font) <= max_w for l in lines):
                return font, lines, size
    font = ImageFont.truetype(FONT_BOLD, s(min_size))
    return font, wrap_pixels(draw, text, font, max_w, max_lines=max_lines), min_size


def compact_metric(val, max_chars=34, strip_parens=False):
    val = re.sub(r"\s+", " ", val).strip()
    if strip_parens:
        no_p = re.sub(r"\s*\([^)]*\)", "", val).strip()
        if len(no_p) >= 2:
            val = no_p
    if len(val) <= max_chars:
        return val
    # Shorten long secondary clause cleanly after middle dot or parenthetical
    no_paren = re.sub(r"\s*\([^)]{10,}\)", "", val).strip()
    if 6 <= len(no_paren) <= max_chars:
        return no_paren
    if " · " in val and len(val) > max_chars:
        parts = [p.strip() for p in val.split(" · ")]
        if len(parts[0]) <= max_chars:
            short_second = re.sub(r"\s+(coding|STEM|domain|via|direct).*$", "", parts[1], flags=re.I).strip()
            comb = f"{parts[0]} · {short_second}" if short_second else parts[0]
            if len(comb) <= max_chars + 4:
                return comb
            return parts[0]
    return val


def draw_base_canvas(theme):
    img = make_gradient(theme["bg_a"], theme["bg_b"]).convert("RGBA")
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    acc = theme["accent"]

    # Ambient editorial light blobs
    od.ellipse((s(830), s(-140), s(1340), s(370)), fill=(acc[0], acc[1], acc[2], 38))
    od.ellipse((s(-140), s(410), s(360), s(880)), fill=(acc[0], acc[1], acc[2], 26))

    # Subtle dot pattern in top-right corner
    for gx in range(880, 1150, 26):
        for gy in range(62, 210, 26):
            od.ellipse((s(gx), s(gy), s(gx + 3), s(gy + 3)), fill=(255, 255, 255, 22))

    # Top accent bar
    od.rectangle((0, 0, W, s(9)), fill=(acc[0], acc[1], acc[2], 255))

    # Inner elevated editorial frame
    od.rounded_rectangle(
        (s(44), s(40), W - s(44), H - s(40)),
        radius=s(24),
        fill=(7, 24, 22, 130),
        outline=(acc[0], acc[1], acc[2], 78),
        width=s(1.5),
    )
    return Image.alpha_composite(img, overlay)


def draw_footer(img, draw, theme, right_tag=None):
    left = s(86)
    right = W - s(86)
    line_y = H - s(116)
    acc = theme["accent"]

    draw.line((left, line_y, right, line_y), fill=(acc[0], acc[1], acc[2], 70), width=s(1.5))

    text_x = left
    if os.path.exists(BEAVER_PATH):
        beaver = Image.open(BEAVER_PATH).convert("RGBA")
        beaver.thumbnail((s(52), s(52)), Image.LANCZOS)
        img.paste(beaver, (left, H - s(101)), beaver)
        text_x = left + s(66)

    f_brand = ImageFont.truetype(FONT_BOLD, s(23))
    f_dom = ImageFont.truetype(FONT_REG, s(18))
    draw.text((text_x, H - s(99)), "Make Money Optimizer", font=f_brand, fill=(244, 250, 248))
    draw.text((text_x, H - s(70)), "makemoneyoptimizer.com", font=f_dom, fill=(168, 215, 204))

    if right_tag:
        f_tag = ImageFont.truetype(FONT_MONO, s(17))
        tw = draw.textlength(right_tag, font=f_tag)
        draw.text((right - tw, H - s(86)), right_tag, font=f_tag, fill=(acc[0], acc[1], acc[2]))


def save_downsampled(img, out_path):
    final = img.convert("RGB").resize((1200, 630), Image.LANCZOS)
    final.save(out_path, format="PNG", optimize=True)


def render_playbook_card(out_path, cat_slug, title, earnings, startup, first_dollar, stats_line):
    theme = CATEGORY_META.get(cat_slug, DEFAULT_THEME)
    acc = theme["accent"]
    img = draw_base_canvas(theme)
    draw = ImageDraw.Draw(img)

    left = s(86)
    right = W - s(86)
    content_w = right - left

    # Top badge row (optically centered vertically using bbox top offset)
    f_badge = ImageFont.truetype(FONT_BOLD, s(17))
    badge_text = theme["name"].upper()
    bb = draw.textbbox((0, 0), badge_text, font=f_badge)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    px, py = s(18), s(10)
    pill_y = s(74)
    pill_h = bh + py * 2
    draw.rounded_rectangle(
        (left, pill_y, left + bw + px * 2, pill_y + pill_h),
        radius=s(999),
        fill=theme["pill_bg"],
        outline=acc,
        width=s(1.5),
    )
    draw.text((left + px - bb[0], pill_y + py - bb[1]), badge_text, font=f_badge, fill=(240, 253, 249))

    f_eyebrow = ImageFont.truetype(FONT_MONO, s(16))
    eyebrow = "FIELD PLAYBOOK  •  2026"
    eb = draw.textbbox((0, 0), eyebrow, font=f_eyebrow)
    ew = eb[2] - eb[0]
    eh = eb[3] - eb[1]
    draw.text((right - ew, pill_y + (pill_h - eh) // 2 - eb[1]), eyebrow, font=f_eyebrow, fill=acc)

    # Headline (pixel-fitted, max 2 lines, balanced at colon, zero orphan words)
    clean_title = re.sub(r"\s*\(2026\)\s*$", "", title).strip()
    f_title, title_lines, t_size = fit_headline(
        draw, clean_title, content_w, max_lines=2, start_size=46, min_size=34, prefer_colon_split=True
    )
    y = s(142)
    line_h = s(t_size * 1.20)
    for line in title_lines:
        draw.text((left, y), line, font=f_title, fill=(248, 252, 250))
        y += line_h

    # 3 Metric Cards row
    cards_y = s(286) if len(title_lines) == 2 else s(248)
    card_h = s(146)
    gap = s(20)
    w1 = int((content_w - gap * 2) * 0.44)
    w2 = int((content_w - gap * 2) * 0.28)
    w3 = content_w - gap * 2 - w1 - w2

    metrics = [
        ("REALISTIC PAY", compact_metric(earnings, 44, strip_parens=False), w1, True),
        ("STARTUP COST", compact_metric(startup, 26, strip_parens=True), w2, False),
        ("FIRST DOLLAR", compact_metric(first_dollar, 26, strip_parens=True), w3, False),
    ]

    f_mlabel = ImageFont.truetype(FONT_MONO, s(14))
    cx = left
    for label, val, cw, highlight in metrics:
        tile_overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        td = ImageDraw.Draw(tile_overlay)
        fill_c = (acc[0], acc[1], acc[2], 32) if highlight else (255, 255, 255, 16)
        out_c = (acc[0], acc[1], acc[2], 145) if highlight else (255, 255, 255, 42)
        td.rounded_rectangle(
            (cx, cards_y, cx + cw, cards_y + card_h),
            radius=s(16),
            fill=fill_c,
            outline=out_c,
            width=s(1.5),
        )
        img = Image.alpha_composite(img, tile_overlay)
        draw = ImageDraw.Draw(img)

        pad = s(22)
        draw.text((cx + pad, cards_y + s(20)), label, font=f_mlabel, fill=acc if highlight else (175, 212, 204))

        val_max_w = cw - pad * 2
        val_font, val_lines, val_sz = fit_headline(
            draw, val, val_max_w, max_lines=2, start_size=24 if highlight else 23, min_size=17
        )
        vy = cards_y + s(54) if len(val_lines) == 2 else cards_y + s(64)
        for vl in val_lines:
            draw.text((cx + pad, vy), vl, font=val_font, fill=(255, 255, 255) if highlight else (235, 245, 242))
            vy += s(val_sz * 1.26)
        cx += cw + gap

    # Research proof strip
    proof_y = cards_y + card_h + s(24)
    f_proof = ImageFont.truetype(FONT_REG, s(19))
    draw.text((left, proof_y), stats_line, font=f_proof, fill=(192, 232, 222))

    draw_footer(img, draw, theme, right_tag="STREET-TESTED PLAYBOOK")
    save_downsampled(img, out_path)


def render_standard_card(out_path, badge, title, subtitle, theme=None, right_tag="STREET-TESTED PLAYBOOKS"):
    theme = theme or DEFAULT_THEME
    acc = theme["accent"]
    img = draw_base_canvas(theme)
    draw = ImageDraw.Draw(img)

    left = s(86)
    right = W - s(86)
    content_w = right - left

    # Badge
    f_badge = ImageFont.truetype(FONT_BOLD, s(19))
    badge_text = badge.upper()
    bb = draw.textbbox((0, 0), badge_text, font=f_badge)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    px, py = s(20), s(10)
    draw.rounded_rectangle(
        (left, s(82), left + bw + px * 2, s(82) + bh + py * 2),
        radius=s(999),
        fill=theme["pill_bg"],
        outline=acc,
        width=s(1.5),
    )
    draw.text((left + px, s(82) + py - s(1)), badge_text, font=f_badge, fill=(240, 253, 249))

    # Headline
    f_title, title_lines, t_size = fit_headline(draw, title, content_w, max_lines=2, start_size=54, min_size=38)
    y = s(166)
    for line in title_lines:
        draw.text((left, y), line, font=f_title, fill=(248, 252, 250))
        y += s(t_size * 1.18)

    # Subtitle (real pixel-width wrapping, up to 3 lines — never chops mid-word!)
    y += s(20)
    f_sub = ImageFont.truetype(FONT_REG, s(25))
    sub_lines = wrap_pixels(draw, subtitle, f_sub, content_w, max_lines=3)
    for line in sub_lines:
        draw.text((left, y), line, font=f_sub, fill=(186, 232, 220))
        y += s(36)

    draw_footer(img, draw, theme, right_tag=right_tag)
    save_downsampled(img, out_path)


def extract_attr(block, name):
    m = re.search(rf'{name}\s*=\s*"([^"]+)"', block)
    if m:
        return m.group(1).strip()
    m = re.search(rf"{name}\s*=\s*'([^']+)'", block)
    return m.group(1).strip() if m else ""


def parse_mdx(filepath):
    raw = open(filepath, encoding="utf-8").read()
    parts = raw.split("---", 2)
    fm = parts[1] if len(parts) >= 3 else ""
    body = parts[2] if len(parts) >= 3 else raw

    def fm_val(key):
        m = re.search(rf'^{key}:\s*"?(.*?)"?\s*$', fm, re.M)
        return m.group(1).strip().strip('"') if m else ""

    title = fm_val("title")
    desc = fm_val("description")
    cat = fm_val("category")
    draft = fm_val("draft").lower() == "true"

    sv_m = re.search(r"<StreetVerdict([\s\S]*?)/>", body)
    sv_block = sv_m.group(1) if sv_m else ""

    tips_m = re.search(r"<OperatorTips[\s\S]*?tips=\{\[([\s\S]*?)\]\}", body)
    tip_count = len(re.findall(r"\btitle:\s*\"", tips_m.group(1))) if tips_m else 0

    traps_m = re.search(r"<RealityTraps[\s\S]*?traps=\{\[([\s\S]*?)\]\}", body)
    trap_count = len(re.findall(r"\btitle:\s*\"", traps_m.group(1))) if traps_m else 0

    src_m = re.search(r"<CommunitySources[\s\S]*?items=\{\[([\s\S]*?)\]\}", body)
    src_count = len(re.findall(r"\blabel:\s*\"", src_m.group(1))) if src_m else len(re.findall(r"^\s*-\s+title:", fm, re.M))

    return {
        "slug": os.path.splitext(os.path.basename(filepath))[0],
        "title": title,
        "description": desc,
        "category": cat,
        "draft": draft,
        "has_verdict": bool(sv_block),
        "earnings": extract_attr(sv_block, "earningsRange"),
        "startup": extract_attr(sv_block, "startupCost"),
        "first_dollar": extract_attr(sv_block, "timeToFirstDollar"),
        "tip_count": tip_count,
        "trap_count": trap_count,
        "src_count": src_count,
    }


def main():
    # 1. Core default, category, and global tool cards
    standard_cards = [
        (
            os.path.join(PUBLIC, "og-default.png"),
            "Global Field Playbooks",
            "Make Money Optimizer",
            "Street-tested side hustle playbooks distilled from Reddit, YouTube breakdowns, official fee schedules, and real pay math.",
            DEFAULT_THEME,
            "ZERO HYPE  •  REAL NET PAY",
        ),
        (
            os.path.join(OG_DIR, "cat-gig-apps.png"),
            "Gig & Delivery Apps",
            "Gig App Side Hustle Playbooks",
            "Real driver tactics, offer filters, peak-hour schedules, and net pay math for DoorDash, Uber Eats, and Instacart.",
            CATEGORY_META["gig-apps"],
            "MULTI-SOURCE PLAYBOOKS",
        ),
        (
            os.path.join(OG_DIR, "cat-local-services.png"),
            "Local & Home Services",
            "Local Service Side Hustle Playbooks",
            "House cleaning, mobile car detailing, lawn care, and dog walking routes straight from active solo operators.",
            CATEGORY_META["local-services"],
            "HIGH-MARGIN LOCAL ROUTES",
        ),
        (
            os.path.join(OG_DIR, "cat-freelancing.png"),
            "Online Freelancing",
            "Online Freelancing Field Playbooks",
            "Bookkeeping, virtual assistance, writing, and remote retainers built from real solo freelancer pricing data.",
            CATEGORY_META["freelancing"],
            "REMOTE RETAINERS",
        ),
        (
            os.path.join(OG_DIR, "cat-reselling-ecommerce.png"),
            "Reselling & Ecommerce",
            "Flipping & Reselling Playbooks",
            "Facebook Marketplace flipping, eBay reselling, sell-through math, and 2026 fee defense from active flippers.",
            CATEGORY_META["reselling-ecommerce"],
            "FAST CASH FLOW",
        ),
        (
            os.path.join(OG_DIR, "cat-digital-products.png"),
            "Digital Products",
            "Digital Product Side Hustle Playbooks",
            "Etsy printables, Amazon KDP self-publishing, and utility templates focused on niches that still convert in 2026.",
            CATEGORY_META["digital-products"],
            "BUILD ONCE  •  HIGH MARGIN",
        ),
        (
            os.path.join(OG_DIR, "cat-content-creators.png"),
            "Content Creators",
            "Creator & Media Side Hustle Playbooks",
            "UGC for brands, Amazon Influencer onsite videos, and creator revenue math without overpriced guru courses.",
            CATEGORY_META["content-creators"],
            "CREATOR MONETIZATION",
        ),
        (
            os.path.join(OG_DIR, "cat-marketing-sales.png"),
            "Marketing & Sales",
            "Marketing & Sales Side Hustle Playbooks",
            "Local SEO, Google Business Profile optimization, and local social media retainers for solo consultants.",
            CATEGORY_META["marketing-sales"],
            "B2B RETAINERS",
        ),
        (
            os.path.join(OG_DIR, "cat-tech-ai.png"),
            "Tech & AI",
            "Tech & AI Side Hustle Playbooks",
            "AI workflow automation (Zapier, Make, n8n) and AI data annotation pay benchmarks with zero passive-income fluff.",
            CATEGORY_META["tech-ai"],
            "MODERN TECH HUSTLES",
        ),
        (
            os.path.join(OG_DIR, "cat-asset-rentals.png"),
            "Asset Rentals",
            "Asset & Space Rental Playbooks",
            "Airbnb co-hosting, Turo car sharing, and rental management math covering real fees, insurance, and ROI.",
            CATEGORY_META["asset-rentals"],
            "REVENUE-SHARE ASSETS",
        ),
        (
            os.path.join(OG_DIR, "tool-hub.png"),
            "Free Calculators",
            "Side Hustle Calculators & Tools",
            "Calculate real gig hourly pay after fuel and wear, set profitable freelance rates, or match a side hustle in 60 seconds.",
            DEFAULT_THEME,
            "USD · CAD · GBP · AUD · EUR",
        ),
        (
            os.path.join(OG_DIR, "tool-gig-wage.png"),
            "Free Calculator",
            "Gig Driver Real Hourly Wage Calculator",
            "See what DoorDash, Uber Eats, Instacart, or rideshare really pay per hour after gas, vehicle wear, and taxes.",
            CATEGORY_META["gig-apps"],
            "FREE IN-BROWSER TOOL",
        ),
        (
            os.path.join(OG_DIR, "tool-freelance-rate.png"),
            "Free Calculator",
            "Freelance Hourly Rate Calculator",
            "Work backwards from target take-home income after taxes, overhead, non-billable admin hours, and time off.",
            CATEGORY_META["freelancing"],
            "FREE IN-BROWSER TOOL",
        ),
        (
            os.path.join(OG_DIR, "tool-matcher.png"),
            "60-Second Quiz",
            "Side Hustle Matcher Quiz",
            "Match your weekly hours, startup budget, vehicle, and skills to the highest-upside Field Playbooks.",
            CATEGORY_META["marketing-sales"],
            "PERSONALIZED MATCH",
        ),
        (
            os.path.join(OG_DIR, "tool-reseller-profit.png"),
            "Free Calculator",
            "eBay, Etsy & Reseller Profit Calculator",
            "Model true net profit after eBay 13.6% fees on shipping and tax, Promoted Listings, Etsy Offsite Ads, and COGS.",
            CATEGORY_META["reselling-ecommerce"],
            "2026 FEE SCHEDULES",
        ),
        (
            os.path.join(OG_DIR, "tool-kdp-royalty.png"),
            "Free Calculator",
            "Amazon KDP Royalty & Print Cost Calculator",
            "Updated for Amazon's July 2026 $12.99 70% eBook cap and the $9.99 50%/60% paperback print cliff.",
            CATEGORY_META["digital-products"],
            "JULY 2026 KDP RULES",
        ),
        (
            os.path.join(OG_DIR, "take-home-ticket.png"),
            "Real Net Pay",
            "The Take-Home Ticket: Hustles Compared",
            "Gross pay is never what you keep. Side-by-side side-hustle net pay after platform fees, fuel, gear, and taxes.",
            DEFAULT_THEME,
            "NET HOURLY BENCHMARKS",
        ),
    ]

    for path, badge, title, subtitle, theme, rtag in standard_cards:
        render_standard_card(path, badge, title, subtitle, theme=theme, right_tag=rtag)

    # 2. Unique per-article OG / Discover PNG card for every published MDX article
    article_count = 0
    for mdx_path in sorted(glob.glob(os.path.join(ARTICLES_DIR, "*.mdx"))):
        art = parse_mdx(mdx_path)
        if art["draft"]:
            continue
        out_path = os.path.join(OG_DIR, f"article-{art['slug']}.png")
        if art["has_verdict"] and art["earnings"]:
            parts = []
            if art["tip_count"]:
                parts.append(f"{art['tip_count']} Operator Tips")
            if art["trap_count"]:
                parts.append(f"{art['trap_count']} Street Traps")
            if art["src_count"]:
                parts.append(f"{art['src_count']} Verified Sources")
            parts.append("30-Day Launch Plan")
            stats_line = "   •   ".join(parts)
            render_playbook_card(
                out_path=out_path,
                cat_slug=art["category"],
                title=art["title"],
                earnings=art["earnings"],
                startup=art["startup"] or "$0–$100",
                first_dollar=art["first_dollar"] or "1–4 weeks",
                stats_line=stats_line,
            )
        else:
            theme = CATEGORY_META.get(art["category"], DEFAULT_THEME)
            badge = theme.get("name", "Field Guide")
            render_standard_card(
                out_path,
                badge=badge,
                title=art["title"],
                subtitle=art["description"],
                theme=theme,
                right_tag="FIELD GUIDE",
            )
        article_count += 1

    # Clean up obsolete Canada-only / legacy PNGs
    for old in (
        "cat-online-freelancing.png",
        "cat-content-creation.png",
        "cat-marketing-for-hire.png",
        "cat-tech-ai-assets.png",
        "cat-taxes-money.png",
        "tool-income-calculator.png",
        "tool-gst-hst.png",
        "tax-checklist.png",
    ):
        p = os.path.join(OG_DIR, old)
        if os.path.exists(p):
            os.remove(p)

    print(
        f"Generated {len(standard_cards)} core/category/tool cards + {article_count} unique article OG cards "
        f"({len(standard_cards) + article_count} total 1200x630 PNGs)."
    )


if __name__ == "__main__":
    main()

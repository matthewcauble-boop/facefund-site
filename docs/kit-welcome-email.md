# Robin's welcome email (Kit)

The first email every signup gets. It uses her answers from the calculator (Kit tags and fields), so it opens with her own number.

## Set it up in Kit (about 3 minutes)

1. Kit → **Send → Sequences → New sequence**. Name it "Welcome".
2. Paste the subject, preview and body below into the first email. Set it to send **immediately**.
3. Kit → **Automate → Visual automations → New automation**.
   Trigger: **Joins a form → "Newsletter site"**. Action: **Subscribe to sequence → Welcome**. Turn it on.
4. When Robin's free-year Substack offer exists, swap the Substack link for it (see below).
5. Send yourself a test from the sequence editor (Kit lets you preview as a subscriber).

The `{% … %}` and `{{ … }}` parts are Kit's personalization. Paste them exactly. A woman who skipped Robin's questions gets the general version.

---

**Subject:** {% if subscriber.plan_monthly != blank %}Your number: ${{ subscriber.plan_monthly }} a month{% else %}You're on my list{% endif %}

**Preview text:** What I wish someone had told me before my facelift.

**Body:**

Hi,

I'm Robin. Thank you for joining my list.

{% if subscriber.plan_monthly != blank %}
You worked out your plan with me: about **${{ subscriber.plan_monthly }} a month**{% if subscriber.timing != blank %} for **{{ subscriber.timing }}**{% endif %}{% if subscriber.city != blank %}, booking in **{{ subscriber.city }}**{% endif %}. That's the whole bill: consults, surgeon, nurse, hotel and aftercare. Not just the number on the quote.
{% endif %}

Here's my confession. I spent 15 years in finance, and I still saved for my facelift the hard way: in my everyday savings, tracked in a spreadsheet. The money sat right next to the roof fund and the vacation fund, so it was hard to tell what was really for my face. More than once, it got spent on something else, and nobody asked me if I was sure.

Then I did thirteen consults, in four states and over Zoom with Seoul and Istanbul. I walked out of one that lasted fifteen minutes and cost a fortune. The surgery was the easy part. The decision was hard.

That's why I'm building Face Fund: a separate high-yield savings account, in your name, just for this. Your face money earns while it waits. No account fees, no debt, and one gentle question before you take money out: "Still saving for your facelift?"

Face Fund isn't open yet. You'll be one of the first to know when it is.

Until then, one question for you. **Hit reply and tell me: what's the one thing you'd be embarrassed to ask your surgeon?** I read every reply, and I'll answer the best ones (anonymously) in my letters.{% if subscriber.phone != blank %} And since you'd rather text, my team will be in touch at your mobile soon.{% endif %}

And come read me: **[claim your free Substack subscription](https://www.byrobinlevine.com/subscribe)**. It's where I write about beauty, aging and money, with total transparency.

Robin

P.S. Face Fund is my company, so I'll always tell you when I mention it. Nothing here is medical or financial advice.

---

## Later emails (ideas for the same sequence)

- **Day 3: "The 5 questions I'd ask in every consult."** Pure value, no pitch.
- **Day 7: "The real invoice."** Her $6,400 hotel and nurse bill, and what a facelift costs all-in.
- **Day 14: "Why I'd never put it on a card."** The no-debt rule, and the check-in.

## Robin's free-year Substack link

Robin creates it in Substack: **Dashboard → Settings → Offers → New offer → 100% off, for 1 year** (or a 1-year free trial). Substack gives a link like `https://www.byrobinlevine.com/subscribe?coupon=…`. Put that link in this email and send it to Gil for the website, which uses the plain subscribe page until then.

// DRAFT legal pages. Replace the [BRACKETED] placeholders and have a lawyer review before launch.
const NOTE = '<p class="draft">Draft template. Not legal advice. Fill in the bracketed details and have it reviewed by a lawyer who knows adult-content law in your country before launch.</p>';
module.exports = {
  order: ['terms', 'privacy', 'dmca', 'records', 'report', 'contact'],
  pages: {
    terms: { nav: 'Terms', title: 'Terms of Use', body: NOTE + `
<p class="upd">Last updated: [DATE]</p>
<h3>1. Who we are</h3><p>This site is run by [OPERATOR NAME] ("we", "us"), address [ADDRESS]. "Selene Coelho" is the name of the creator whose content is shown here.</p>
<h3>2. Adults only</h3><p>You may enter only if you are at least 18 years old, or the age of majority where you live, whichever is higher. This site contains sexually explicit material. By entering you confirm that you are an adult, that you choose to view it, and that viewing it is legal where you are. We may ask you to prove your age at any time and may block access if you cannot.</p>
<h3>3. Access passes</h3><p>You pay once for a pass (day, 30 days or lifetime, as listed at checkout). Passes do not renew automatically. A pass is personal to you and works on the device where you unlock it, plus any other device we allow. Prices are shown before you pay and include taxes where required.</p>
<h3>4. Refunds</h3><p>Because content is available immediately, passes are not refundable once unlocked, except where the law gives you a right to a refund or if the site fails to work as described. Contact us within [14] days if something went wrong.</p>
<h3>5. What you may not do</h3><ul><li>Download, copy, record, screenshot, re-upload, sell or share any content.</li><li>Share your pass or log in details.</li><li>Remove or hide the watermark with your member ID.</li><li>Scrape the site or use bots.</li><li>Let anyone under 18 see the site.</li></ul><p>Each item is watermarked with a member ID so leaks can be traced. If we find a leak we may cancel the pass without refund and take legal action.</p>
<h3>6. Ownership</h3><p>All content belongs to the creator or is used with permission. You get a private, non-transferable right to view it while your pass is valid.</p>
<h3>7. Ending access</h3><p>We may end a pass without refund if you break these terms. You may stop using the site at any time.</p>
<h3>8. Liability</h3><p>The site is provided "as is". To the extent the law allows, we are not liable for indirect loss. Nothing here limits rights you have by law as a consumer.</p>
<h3>9. Law and disputes</h3><p>These terms follow the law of [JURISDICTION]. Courts of [JURISDICTION] decide disputes, unless mandatory consumer law says otherwise.</p>` },
    privacy: { nav: 'Privacy', title: 'Privacy and Cookies', body: NOTE + `
<p class="upd">Last updated: [DATE]</p>
<h3>What we collect</h3><ul><li><b>Age gate:</b> a signed cookie saying you confirmed your age. We do not store the date of birth you type.</li><li><b>Pass:</b> a signed cookie with your pass expiry and member ID.</li><li><b>Age verification:</b> [PROVIDER] checks your ID or face estimate. We receive only a yes or no result, not your ID.</li><li><b>Payment:</b> [PAYMENT PROVIDER] handles your card or payment details. We never see them. We keep the order, plan and amount.</li><li><b>Server logs:</b> IP address and request time, kept for [30] days to prevent fraud and leaks.</li></ul>
<h3>What we do not do</h3><p>No advertising trackers, no third-party analytics, no selling of data. Bank statements show a neutral name: [BILLING DESCRIPTOR].</p>
<h3>Cookies</h3><p>Only the strictly necessary cookies above. They are HttpOnly and expire with your age confirmation (24 hours) or your pass.</p>
<h3>Your rights</h3><p>If you live in the EU, UK or similar, you can ask to see, correct, export or delete your data, and complain to your data authority. Write to [EMAIL]. We reply within 30 days.</p>
<h3>Who processes your data</h3><p>[OPERATOR NAME] is the controller. Processors: [HOSTING PROVIDER], [PAYMENT PROVIDER], [AGE VERIFICATION PROVIDER].</p>` },
    dmca: { nav: 'DMCA and takedown', title: 'DMCA and Takedown Policy', body: NOTE + `
<h3>Copyright notices</h3><p>If you own a copyright that you believe is used here without permission, send our designated agent: your name and contact details, a description of the work, the exact URL, a statement that you act in good faith, a statement under penalty of perjury that the notice is accurate and that you are the owner or authorised, and your signature.</p>
<p>Designated agent: [AGENT NAME], [ADDRESS], [EMAIL].</p>
<h3>Counter-notice</h3><p>If you think content was removed by mistake, send a counter-notice with the same details and your consent to the local court. We will restore the content as the law requires.</p>
<h3>Repeat infringers</h3><p>We close the accounts of people who repeatedly infringe.</p>
<h3>Intimate images shared without consent</h3><p>If an intimate image or video of you appears here without your consent, write to [EMAIL] with the URL. We remove it as fast as we can, within 24 hours, and you do not need to prove copyright. The same goes for any content showing a person under 18: we remove it at once and report it to the authorities.</p>` },
    records: { nav: 'Record-keeping statement', title: 'Record-keeping Statement', body: NOTE + `
<p>Every person shown on this site was at least 18 years old when the content was made. Before publishing, we check a government-issued photo ID for each performer and keep a copy together with a signed consent and release.</p>
<p>These records are held by the custodian of records: [CUSTODIAN NAME], [PHYSICAL ADDRESS, NOT A P.O. BOX], and are available for inspection as the law requires (for example 18 U.S.C. §2257 and 28 C.F.R. Part 75 where they apply).</p>
<p>This statement applies to all content on the site. Content made by third parties is not published here.</p>` },
    report: { nav: 'Report content', title: 'Report Content', body: NOTE + `
<p>Tell us right away if you see something that should not be here. Write to <b>[EMAIL]</b> with the link and a short note. Choose a subject line:</p>
<ul><li><b>"Underage"</b>: anyone who looks or may be under 18. Removed immediately and reported.</li><li><b>"No consent"</b>: you are in a video or picture and did not agree. Removed within 24 hours.</li><li><b>"Copyright"</b>: see the DMCA page.</li><li><b>"Other"</b>: anything else that worries you.</li></ul>
<p>In an emergency or if a child is at risk, contact your local police. In the EU you can also use the national hotline at inhope.org.</p>` },
    contact: { nav: 'Contact', title: 'Contact', body: NOTE + `
<p>Support, billing, privacy and takedown requests: <b>[EMAIL]</b>. We answer within [2] working days. For takedown requests we answer within 24 hours.</p>
<p>Operator: [OPERATOR NAME], [ADDRESS], [COUNTRY].</p>` },
  },
};

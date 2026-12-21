# Records Desk - statutory rules research

*Prepared 2026-12-21 for the Records Desk (Forge / Jira Service Management) Codegeist 2026 entry. Companion data file: `statutes.json` (same content, machine-readable).*

**This is research for configurable software defaults, not legal advice.** The app should show neutral wording plus the citation, and every rule below should be editable by the customer. Statutory quotes are copied from the legislature / official-code sites named in each section (accessed 2026-12-21); guidance quotes come from the named official body. Where an item could not be confirmed it is flagged **VERIFY**.

## Summary table

| Jurisdiction | Response deadline (what "respond" means) | Acknowledgment | Extension | Clarification effect | Already-online referral | Repeat / commercial / bot / vexatious |
|---|---|---|---|---|---|---|
| **Illinois FOIA** 5 ILCS 140 (demo default) | **5 business days** after receipt (day of receipt excluded): *comply or deny*; silence = denial. 3(d) | None as such (separate 5-business-day *notices* for attachment-only email, recurrent, voluminous, person-verification). | **+5 business days** from original due date, 7 listed reasons; written notice of reasons + new date **within the original 5 business days**; or any length by written agreement. 3(e)-(f) | **None** - no clarification tolling in the Act. Only pauses: person-verification 3(j) (tolled until verified; may deny after 30 days) and voluminous 3.6 (requester gets 10 business days to narrow). | **Yes** - s.8.5: notify requester record is online and direct to the website; requester may resubmit if they cannot access. | Commercial: 21 *working* days (3.1). Recurrent (50 in 12 mo / 15 in 30 d / 7 in 7 d): 21 business days (3.2). Voluminous (>5 categories in 20 bd or >500 pages): 3.6 multi-step. Identical repeat of same unchanged records = deemed unduly burdensome 3(g). **Bot check** 3(j) (new 2026). |
| **US federal FOIA** 5 U.S.C. 552 | **20 working days** (excl. Sat/Sun/legal holidays): *determine* whether to comply + notify; production follows "promptly". (a)(6)(A)(i) | Tracking number for requests taking >10 days (a)(7) - not a true ack deadline. | **+10 working days** for "unusual circumstances" (3 listed), written notice with date; then offer to narrow / alternative time frame. (a)(6)(B) | **Pauses** - agency may make **one** info request (and fee clarifications) and toll the 20 days until the reply arrives; clock then resumes. No statutory close-out. (a)(6)(A) | Reading-room records (a)(2) incl. **"rule of three"** (requested 3+ times / likely to be requested again). Referral to reading room is an inference from the (a)(3)(A) carve-out - **VERIFY**. | Aggregation by agency regulation if single request in substance and "clearly related" (a)(6)(B)(iv); multitrack (a)(6)(D). No vexatious/bot rule. |
| **Texas PIA** Gov't Code ch. 552 | **10 business days**: *produce* promptly, or certify in writing and set a date/hour. 552.221(a),(d) (AG-ruling request + notice also 10 business days; comments 15). | None (the (d) certification is the practical ack). | No cap: written certification + date and hour "within a reasonable time". | **Restarts** (case law) - good-faith clarification: 10-business-day AG-ruling period runs from receipt of the reply (*City of Dallas v. Abbott*, as stated in AG Handbook). **Request withdrawn if no written reply by the 61st day**; notice must state consequences; certified mail if original had a mailing address. 552.222 | **Yes** - 552.221(b-1): exact URL, readily available; requester may still insist on copies; email must carry conspicuous statement. | 552.275 staff-time limits (>=15 h/month, >=36 h/yr): written cost estimate within 10 days; unpaid estimate blocks new requests. No vexatious/bot rule. |
| **Washington PRA** RCW 42.56 | **5 business days** *initial response* (provide / link / ack+estimate / ack+clarify / deny); production by the estimate. 42.56.520(1) | **Yes** - same 5 business days, with reasonable time estimate. | No cap: "reasonable estimate"; reasons listed in 520(2); installments allowed 080(2). | **Pauses in effect** - a clarification request *is* a valid 5-day response; more time allowed while awaiting. Wholly unclear + no reply = agency need not respond (520(3)(b)); **30-day** abandonment is only in advisory WAC 44-14-04003(8). | **Yes** - 520(1)(b): link to the specific records; copies if requester can't access internet. | **Bot request** 42.56.080(3): may deny if one of multiple requests in 24 h and excessive interference. Cannot deny merely as overbroad 080(2); "all records" requests invalid 080(1)(a). |
| **UK FOIA 2000** | **20 working days** following receipt; comply with s.1(1) (confirm/deny + communicate) or refuse (s.17). s.10(1) | None statutory. | Only for public-interest test: "reasonable" time (ICO: normally +20 working days); fee notice stops the clock (s.10(2)). s.17 notice still due in 20 days. | **Clock does not start until clarification is received** (s.1(3), s.10(6)(b)); ICO: new 20 working days from day after. Code: wait **two months** before closing. | **Yes** - s.21 (reasonably accessible by other means; absolute exemption) - still needs a s.17 refusal notice in 20 working days. | **s.14(1) vexatious**; **s.14(2) repeated** (identical/similar, after compliance); **s.12 cost limit** GBP 600 / 450 at GBP 25/hour; **aggregation** (same person or concerted/campaign, similar information, 60 consecutive working days). |
| **California CPRA** Gov. Code 7920.000 ff. | **10 calendar days** to determine + state estimated date (until 31 Dec 2026) -> **10 business days from 1 Jan 2027** (AB 1821). 7922.535(a) | None separate. | **+14 days** (calendar -> business from 2027) for "unusual circumstances" (6 listed incl. cyberattack since 1-1-2026); written notice from agency head/designee with reasons and date. | **None** - duty to assist (7922.600) but no tolling/restart/close rule. | **Yes** - 7922.545; must provide a copy if requester can't access the website. | None found (voluminous = unusual circumstance only). |
| **New York FOIL** POL 84-90 | **5 business days**: grant, deny in writing, or acknowledge with approximate date. 89(3)(a) | **Yes** - 5 business days, with date reasonable and normally <= 20 business days. | Date certain + written reason if >20 business days from the acknowledgement. | **No express rule** - may reply that the request is not "reasonably described" with directions (21 NYCRR 1401.5(c)(1)); clock keyed to a request "reasonably described". **VERIFY** | **Yes (regulation)** - 21 NYCRR 1401.5(b): tell requester the records are on the internet *and* available in print. | Agency **may not** deny as voluminous/burdensome where an outside service can be engaged. Name-and-address-list certification. |
| **Florida ch. 119** | **No numeric deadline** - acknowledge "promptly", respond in good faith, produce in a "reasonable time". 119.07(1)(c) | "Promptly" only. | None. | **None** in statute. | **No** provision (AG Manual: need not try other sources first). | Special service charge for extensive resources 119.07(4)(d). No vexatious rule. |
| **New Mexico IPRA** 14-2-1 ff. | **15 days** (calendar per NM DOJ guide) from receipt by the custodian's office: permit inspection. 14-2-8(D), 14-2-11 | **Yes** - 3 business days: written explanation of when records will be available ("Three-Day Letter"). | "Excessively burdensome or broad": written notice within 15 days; additional *reasonable* time. 14-2-10 | **None** - no tolling; if requester doesn't answer, custodian must still act on plain language (AG guide commentary). | Not found. | None found. |
| **India RTI 2005** | **30 days** (48 hours life/liberty; +5 days via APIO): *decide* (provide/reject); silence = deemed refusal. s.7(1)-(2) | None. | Only third-party info (decision within 40 days, s.11(3)); fee-payment period excluded (s.7(3)(a)). | **None** in the Act; fee intimation is the only pause. | Not provided (s.4(2) proactive disclosure only) - **VERIFY**. | None in Act (s.7(9) only limits the *form* of information). |

### What the `clarification.effect` values mean in `statutes.json`

- `none` - asking for clarification does not change any deadline.
- `pauses` - the clock stops while waiting and *resumes where it left off* when the reply arrives (US federal; Washington in effect).
- `restarts` - the period is measured again from the date the reply arrives (Texas, via *City of Dallas v. Abbott*).
- `clock_starts_on_receipt` - the clock has not begun until the clarified/valid request arrives (UK s.10(6)(b); New York "reasonably described").

Extra rule `kind` values used beyond the five in the brief: `burdensome` (undue-burden / overbroad / cost-limit rules) and, for Illinois 3(j), `bot`. Extra top-level fields: `submission`, `upcomingChange` (California only), `sources`.

## Product-design takeaways (short)

1. **Referral can answer a request instantly** in IL (s.8.5), TX (552.221(b-1)), WA (520(1)(b)), CA (7922.545), UK (s.21) and NY (regulation) - but every one keeps a fallback (resubmit / copies on request / refusal-notice still due in time). Do not auto-close without the required notice text.
2. **Clarification handling differs sharply**: IL, CA, NM, FL, IN have *no* pause - the clock keeps running; US federal allows one pause; UK starts the clock only on receipt of the clarification; Texas restarts the AG-ruling period and withdraws after 61 days (with certified-mail rules); WA treats the clarification request as the valid 5-day reply.
3. **Rules need effective dates.** California changes from calendar to business days on **2027-01-01** (AB 1821), and Illinois changed on **2026-01-01** (P.A. 104-438). The rules table should be date-versioned and keyed on the request's *received* date.
4. **"Respond" is not "produce"** - IL (comply or deny), federal (determine), WA (initial response), CA (determination + estimate), NY (acknowledge) versus TX/NM (produce/permit inspection) and UK (communicate or refuse). Model "decision due", "acknowledgment due" and "production target" separately.
5. **Illinois special tracks** (commercial 21 *working* days, recurrent 21 business days, voluminous multi-step, bot verification tolling) each replace the 5-day clock and each carry their own 5-business-day *notice* duty.
6. **Different "day" definitions**: UK working days exclude bank holidays in *any* UK nation; Texas lets bodies designate non-business days; California is calendar days until 2027; NM says "15 days"; India says "days".

---

## 1. Illinois Freedom of Information Act (`us-il`)
- **Citation:** 5 ILCS 140
- **Statute (official):** https://www.ilga.gov/Documents/legislation/ilcs/documents/000501400K3.htm
- **Guidance (official):** https://illinoisattorneygeneral.gov/open-and-honest-government/pac/
- **Accessed:** 2026-12-21
- **Verify flag:** false - Statute text was read on ilga.gov and is current through P.A. 104-438 (eff. 1-1-2026). Items for human/counsel confirmation: (1) no PAC guidance or binding opinion on clarification tolling was found; the statute has none, so effect='none' is an absence-of-rule finding. (2) Whether the 5-business-day clock is stopped while a body waits for a requester to cure an email-attachment request under amended 3(c) is not stated (the AG newsletter says the body must notify within 5 business days and, if the requester does not submit a new request, the request is effectively not pursued - confirm wording). (3) Holiday list is not in FOIA; use the Illinois statutory holidays (Statute on Statutes 5 ILCS 70/1.11 cross-reference) and confirm for City of Chicago operations.

### Response deadline

- **Length:** 5 business days
- **Clock starts:** day after receipt (the day of receipt is excluded; 5 ILCS 70/1.11)
- **What 'respond' means:** comply with OR deny (decision, not necessarily full production). A denial must be in writing per s.9.
- **Citation:** 5 ILCS 140/3(d)

> Each public body shall, promptly, either comply with or deny a request for public records within 5 business days after its receipt of the request, unless the time for response is properly extended under subsection (e) of this Section. Denial shall be in writing as provided in Section 9 of this Act. Failure to comply with a written request, extend the time for response, or deny a request within 5 business days after its receipt shall be considered a denial of the request.

### Acknowledgment

None found in the statute.

### Extensions

- **Length:** 5 business
- **Measured from:** the original due date (so up to 10 business days total)
- **Conditions:**
  - (i) records stored in whole or in part at other locations than the office having charge of them
  - (ii) request requires collection of a substantial number of specified records
  - (iii) request couched in categorical terms and requires an extensive search
  - (iv) records not located in routine search; additional efforts being made
  - (v) records require examination and evaluation by competent personnel to decide exemptions/redactions
  - (vi) cannot be complied with in 5 business days without unduly burdening or interfering with operations
  - (vii) need for consultation with another public body or among components with a substantial interest
  - OR the requester and public body agree in writing to any longer period
- **Notice required:** yes
- **Notice deadline:** within 5 business days after receipt of the request
- **Notice content:** the reasons for the extension AND the date by which the response will be forthcoming
- **Citation:** 5 ILCS 140/3(e), 3(f)

> (e) The time for response under this Section may be extended by the public body for not more than 5 business days from the original due date for any of the following reasons: … (f) When additional time is required for any of the above reasons, the public body shall, within 5 business days after receipt of the request, notify the person making the request of the reasons for the extension and the date by which the response will be forthcoming. Failure to respond within the time permitted for extension shall be considered a denial of the request.

### Clarification

- **Effect on the clock:** `none`
- **Citation:** 5 ILCS 140/3(g) (conferral on burdensome categorical requests); 5 ILCS 140/3.6(b) (voluminous: 10 business days to amend)
- **Notes:** Section 3 contains NO general clarification tolling: asking a requester to clarify does not pause the 5-business-day clock, and there is no auto-close rule. Statutory exceptions: (a) s.3(g) - before treating a categorical request as unduly burdensome the body must offer a chance to confer, and the burdensome response counts as a denial; (b) s.3.6 voluminous - requester gets 10 business days to narrow, and the body's clock is then 5 business days from the response/last day to respond; (c) s.3(j) (new 1-1-2026) - the clock is TOLLED while the body waits for a requester to verify that they are a 'person' (bot check); denial allowed if no verification within 30 days.

> Before invoking this exemption, the public body shall extend to the person making the request an opportunity to confer with it in an attempt to reduce the request to manageable proportions.

### Already-published records

- **Referral allowed:** yes
- **Conditions:** Record must be published on the public body's own website. Body must notify the requester that the record is available online AND direct them to the website where it can be reasonably accessed. If the requester cannot reasonably access it, they may re-submit stating so and the body must then provide it under s.3.
- **Citation:** 5 ILCS 140/8.5

> (a) Notwithstanding any provision of this Act to the contrary, a public body is not required to copy a public record that is published on the public body's website. The public body shall notify the requester that the public record is available online and direct the requester to the website where the record can be reasonably accessed. (b) If the person requesting the public record is unable to reasonably access the record online after being directed to the website pursuant to subsection (a) of this Section, the requester may re-submit his or her request for the record stating his or her inability to reasonably access the record online, and the public body shall make the requested record available for inspection or copying as provided in Section 3 of this Act.

### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**commercial** - Requests for records to be used for a commercial purpose (sale, resale, solicitation/advertisement; news media and non-profit/scientific/academic principal-purpose requests excluded). The normal 5-business-day clock does not apply.

- Deadline effect: Respond within 21 WORKING days (s.3.1 uses 'working days') with an estimate of time and fees, a denial, an unduly-burdensome notice, or the records. Then comply 'within a reasonable period'. No PAC review of the commercial-purpose determination except on whether it was properly classified.
- Citation: 5 ILCS 140/3(i), 3.1(a), 2(c-10), 9.5(b)

> A public body shall respond to a request for records to be used for a commercial purpose within 21 working days after receipt. The response shall (i) provide to the requester an estimate of the time required by the public body to provide the records requested and an estimate of the fees to be charged, which the public body may require the person to pay in full before copying the requested documents, (ii) deny the request pursuant to one or more of the exemptions set out in this Act, (iii) notify the requester that the request is unduly burdensome and extend an opportunity to the requester to attempt to reduce the request to manageable proportions, or (iv) provide the records requested.

**recurrent** - 'Recurrent requester' = same requester who in the preceding 12 months made to the same public body at least 50 requests, OR 15 within 30 days, OR 7 within 7 days (news media / non-profit / academic principal-purpose requests not counted).

- Deadline effect: Within 5 business days the body must notify the requester that it is treating the request as recurrent, why, and that an initial response will come within 21 business days; the 21-business-day response then replaces the 5-day clock.
- Citation: 5 ILCS 140/2(g), 3.2(a)-(b), 3(i)

> (a) Notwithstanding any provision of this Act to the contrary, a public body shall respond to a request from a recurrent requester, as defined in subsection (g) of Section 2, within 21 business days after receipt. … (b) Within 5 business days after receiving a request from a recurrent requester, as defined in subsection (g) of Section 2, the public body shall notify the requester (i) that the public body is treating the request as a request under subsection (g) of Section 2, (ii) of the reasons why the public body is treating the request as a request under subsection (g) of Section 2, and (iii) that the public body will send an initial response within 21 business days after receipt in accordance with subsection (a) of this Section.

**voluminous** - 'Voluminous request' = (i) more than 5 individual requests for more than 5 different categories of records in 20 business days, or (ii) compilation of more than 500 letter/legal pages (unless one single record exceeds 500 pages). News media/non-profit/academic principal-purpose requests excluded.

- Deadline effect: Respond within 5 business days with 8-point notice; requester has 10 business days to amend; body then has the EARLIER of 5 business days after the requester's reply or 5 business days after the last day to reply; may extend a further 10 business days (3.6(d)). Requester may seek PAC review of whether the request is really voluminous (9.5(b-5)).
- Citation: 5 ILCS 140/2(h), 3.6(a)-(d), 9.5(b-5)

> (a) Notwithstanding any provision of this Act to the contrary, a public body shall respond to a voluminous request within 5 business days after receipt. The response shall notify the requester: (i) that the public body is treating the request as a voluminous request; (ii) the reasons why the public body is treating the request as a voluminous request; (iii) that the requester must respond to the public body within 10 business days after the public body's response was sent and specify whether the requester would like to amend the request in such a way that the public body will no longer treat the request as a voluminous request; … (b) A public body shall provide a person making a voluminous request 10 business days from the date the public body's response pursuant to subsection (a) of this Section is sent to amend the request in such a way that the public body will no longer treat the request as a voluminous request.

**burdensome** - Categorical ('all records') requests may be refused as unduly burdensome only if there is no way to narrow them AND the burden outweighs the public interest, after offering the requester a chance to confer; refusal must be in writing with reasons and counts as a denial. Repeat requests from the same person for the same unchanged/identical records already provided or properly denied are DEEMED unduly burdensome. A body that missed the deadline cannot later claim undue burden.

- Deadline effect: No pause. The burdensome response must itself be issued within the 5/10 business-day period.
- Citation: 5 ILCS 140/3(g), 3(d), 3(f)

> Repeated requests from the same person for the same records that are unchanged or identical to records previously provided or properly denied under this Act shall be deemed unduly burdensome under this provision.

**bot** - NEW (P.A. 104-438, eff. 1-1-2026): within 5 business days a body with a reasonable belief that a request was not submitted by a 'person' may require oral/written verification; may not demand personal/private/identifying information to verify.

- Deadline effect: TOLLS the response deadline until the requester verifies; if no verification within 30 days after the body asks, the body may deny.
- Citation: 5 ILCS 140/3(j)

> Within 5 business days after its receipt of the request, a public body that has a reasonable belief that a request was not submitted by a person may require the requester to verify orally or in writing that the requester is a person. The deadline for the public body to respond to the request shall be tolled until the requester verifies that he or she is a person. If the requester fails to verify that he or she is a person within 30 days after the public body requests such a verification, then the public body may deny the request.

**aggregation** - No rule combining different requests into one. Counting rules only: for recurrent/voluminous status 'one request may identify multiple records', and requests are counted per public body. Requests from different requesters are not aggregated by statute.

- Citation: 5 ILCS 140/2(g), 2(h)

> One request may identify multiple records to be inspected or copied.

**frequently_requested** - None. (Only the s.8.5 website carve-out.)


### Weekends and holidays

Business days exclude Saturdays, Sundays and State holidays. The Act does not define 'business day'; the Statute on Statutes computes time by excluding the first day and, if the last day is a Saturday, Sunday or a holiday defined or fixed by any Illinois statute, excluding that day (and any following weekend/holiday). Receipt day is not counted. Note 3.1 (commercial) says 'working days' while 3.2 says 'business days'.

### Email / portal requests and forms

- **Email/portal valid:** yes
- **Agency may require its own form:** no
- **Citation:** 5 ILCS 140/3(c)
- **Notes:** Since 1-1-2026 an emailed request whose substance is only in an attachment or hyperlink may be treated as not yet a request; the body must, within 5 business days, tell the requester that the whole request must appear in the body of the email (3(c)). Whether the clock runs while that notice is outstanding is not stated in the statute - see verifyNotes.

> Requests for inspection or copies shall be made in writing and directed to the public body. Written requests may be submitted to a public body via personal delivery, mail, telefax, or other means available to the public body. Electronic requests under this Section must appear in their entirety within the body of the electronic submission. As a cybersecurity measure, no public body shall be required to open electronically attached files or hyperlinks to view or access details of a request. … A public body may honor oral requests for inspection or copying. A public body may not require that a request be submitted on a standard form or require the requester to specify the purpose for a request, except to determine whether the records are requested for a commercial purpose or whether to grant a request for a fee waiver.

### Sources read

- ilga.gov 5 ILCS 140/1, 2, 3, 3.1, 3.2, 3.5, 3.6, 8.5, 9, 9.5 (text shows source P.A. 104-438, eff. 1-1-26)
- ilga.gov 5 ILCS 70/1.11
- Illinois AG PAC Winter 2026 newsletter (P.A. 104-438 summary)


---

## 2. Freedom of Information Act (United States) (`us-fed`)
- **Citation:** 5 U.S.C. 552
- **Statute (official):** https://www.govinfo.gov/content/pkg/USCODE-2024-title5/html/USCODE-2024-title5-partI-chap5-subchapII-sec552.htm
- **Guidance (official):** https://www.justice.gov/oip/freedom-information-act-5-usc-552
- **Accessed:** 2026-12-21
- **Verify flag:** **TRUE** - Operative text for (a)(6)(A)-(B), (a)(2)(D) and (a)(3)(A) read on govinfo.gov (2024 edition of the Code); no 2025-26 amendments to these paragraphs were found, but uscode.house.gov could not be loaded to confirm currency. Needs human check: (1) whether receipt day counts when computing the 20 days (statute silent; agency regulations/OIP guidance control); (2) the 'answer by pointing to the reading room' inference; (3) agency-specific closing period for unanswered clarification requests (set in each agency's regulations).

### Response deadline

- **Length:** 20 business days
- **Clock starts:** date the request is first received by the appropriate agency component, but no later than 10 days after receipt by any component designated in the agency's regulations to receive requests (statute does not say whether receipt day counts; common agency practice counts from the next working day)
- **What 'respond' means:** DETERMINE whether to comply and immediately notify the requester of the determination and reasons, the right to FOIA Public Liaison help, and (if adverse) appeal rights - not necessarily produce. Records must then be 'promptly' made available.
- **Citation:** 5 U.S.C. 552(a)(6)(A)(i)

> Each agency, upon any request for records made under paragraph (1), (2), or (3) of this subsection, shall—(i) determine within 20 days (excepting Saturdays, Sundays, and legal public holidays) after the receipt of any such request whether to comply with such request and shall immediately notify the person making such request of— (I) such determination and the reasons therefor; (II) the right of such person to seek assistance from the FOIA Public Liaison of the agency; and (III) in the case of an adverse determination— (aa) the right of such person to appeal to the head of the agency, within a period determined by the head of the agency that is not less than 90 days after the date of such adverse determination; and (bb) the right of such person to seek dispute resolution services from the FOIA Public Liaison of the agency or the Office of Government Information Services

### Acknowledgment

- **Length:** 10 unspecified ('days')
- **Citation:** 5 U.S.C. 552(a)(7)(A)
- **Notes:** This is a tracking-number duty, not a true acknowledgment deadline. The statute sets no acknowledgment period; agency regulations commonly require a prompt written acknowledgment (not verified here).

> establish a system to assign an individualized tracking number for each request received that will take longer than ten days to process and provide to each person making a request the tracking number assigned to the request

### Extensions

- **Length:** 10 business ('working days')
- **Conditions:**
  - 'unusual circumstances' only to the extent reasonably necessary: (I) need to search for/collect records from field facilities or separate establishments
  - (II) need to search for, collect and examine a voluminous amount of separate and distinct records demanded in a single request
  - (III) need for consultation with another agency or among components having substantial interest
- **Notice required:** yes
- **Notice content:** written notice setting forth the unusual circumstances and the date on which a determination is expected to be dispatched; if the request cannot be processed within the extended limit, the agency must offer the requester a chance to narrow the request or agree an alternative time frame, make its FOIA Public Liaison available, and notify of the right to seek OGIS dispute resolution
- **Citation:** 5 U.S.C. 552(a)(6)(B)(i)-(iii)

> In unusual circumstances as specified in this subparagraph, the time limits prescribed in either clause (i) or clause (ii) of subparagraph (A) may be extended by written notice to the person making such request setting forth the unusual circumstances for such extension and the date on which a determination is expected to be dispatched. No such notice shall specify a date that would result in an extension for more than ten working days, except as provided in clause (ii) of this subparagraph.

### Clarification

- **Effect on the clock:** `pauses`
- **Max times:** 1
- **Citation:** 5 U.S.C. 552(a)(6)(A)(ii) (flush language following clause (ii))
- **Notes:** ONE information request may toll the clock (statute: 'one request'); fee-assessment clarifications may toll additionally ('if necessary'), and each tolling ends when the requester's response is received - the clock then resumes (it does not restart at zero). The statute sets no 'close if no reply' period; agencies set that in their own FOIA regulations (not verified here - check agency regs, e.g. 28 CFR Part 16 for DOJ).

> The 20-day period shall not be tolled by the agency except—(I) that the agency may make one request to the requester for information and toll the 20-day period while it is awaiting such information that it has reasonably requested from the requester under this section; or (II) if necessary to clarify with the requester issues regarding fee assessment. In either case, the agency's receipt of the requester's response to the agency's request for information or clarification ends the tolling period.

### Already-published records

- **Referral allowed:** yes
- **Conditions:** Applies to records an agency must proactively post in its electronic reading room under 552(a)(2): final opinions/orders, policy statements, staff manuals, and 'rule of three' records. The request-response duty in 552(a)(3)(A) expressly excludes records made available under (a)(1) and (a)(2). The agency should still issue the s.552(a)(6)(A) determination within 20 working days (a determination that the records are in the reading room, with the location).
- **Citation:** 5 U.S.C. 552(a)(2)(D); 552(a)(3)(A)
- **Notes:** VERIFY: the statute does not literally say 'an agency may answer a request by pointing to the reading room'; this is an inference from the (a)(3)(A) carve-out and standard agency practice. Confirm against DOJ OIP guidance / agency regulations before presenting as a rule.

> (2) Each agency, in accordance with published rules, shall make available for public inspection in an electronic format— … (D) copies of all records, regardless of form or format— (i) that have been released to any person under paragraph (3); and (ii)(I) that because of the nature of their subject matter, the agency determines have become or are likely to become the subject of subsequent requests for substantially the same records; or (II) that have been requested 3 or more times; … (3)(A) Except with respect to the records made available under paragraphs (1) and (2) of this subsection, and except as provided in subparagraph (E), each agency, upon any request for records which (i) reasonably describes such records and (ii) is made in accordance with published rules stating the time, place, fees (if any), and procedures to be followed, shall make the records promptly available to any person.

### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**frequently_requested** - 'Rule of three': records released under a request that the agency determines are likely to be requested again, or that have been requested 3 or more times, must be posted in the electronic reading room (with a general index).

- Deadline effect: Once posted, later requests for the same records can be answered by referral to the reading room (see alreadyPublic). Counting the 3rd request is the trigger.
- Citation: 5 U.S.C. 552(a)(2)(D)(ii)(I)-(II), (E)

> (D) copies of all records, regardless of form or format— (i) that have been released to any person under paragraph (3); and (ii)(I) that because of the nature of their subject matter, the agency determines have become or are likely to become the subject of subsequent requests for substantially the same records; or (II) that have been requested 3 or more times

**aggregation** - Agencies MAY, by regulation issued after notice and comment, aggregate requests by the same requester or by a group acting in concert if they reasonably believe the requests are really a single request that would satisfy 'unusual circumstances' and involve clearly related matters. Unrelated matters may not be aggregated. (Fee aggregation is governed by OMB fee guidelines and agency fee regulations - not verified here.)

- Deadline effect: Aggregated requests are treated as one for unusual-circumstances purposes (allowing the 10-working-day extension).
- Citation: 5 U.S.C. 552(a)(6)(B)(iv)

> Each agency may promulgate regulations, pursuant to notice and receipt of public comment, providing for the aggregation of certain requests by the same requestor, or by a group of requestors acting in concert, if the agency reasonably believes that such requests actually constitute a single request, which would otherwise satisfy the unusual circumstances specified in this subparagraph, and the requests involve clearly related matters. Multiple requests involving unrelated matters shall not be aggregated.

**voluminous** - No separate 'voluminous requester' category; voluminous requests fall under unusual circumstances (a)(6)(B)(iii)(II) and agency multitrack processing (a)(6)(D), which may give requesters a chance to narrow scope to reach a faster track.

- Deadline effect: 10-working-day extension; further time by agreement/alternative time frame; 'exceptional circumstances' court relief (a)(6)(C).
- Citation: 5 U.S.C. 552(a)(6)(B)(iii)(II), (a)(6)(C), (a)(6)(D)

> (II) the need to search for, collect, and appropriately examine a voluminous amount of separate and distinct records which are demanded in a single request

**vexatious** - None in the statute.


**bot** - None in the statute.


### Weekends and holidays

The 20-day and the 10-day extension periods exclude Saturdays, Sundays and legal public holidays ('20 days (excepting Saturdays, Sundays, and legal public holidays)'; 'ten working days'). Appeals also 20 days on the same basis.

### Email / portal requests and forms

- **Email/portal valid:** yes
- **Agency may require its own form:** no
- **Citation:** 5 U.S.C. 552(a)(3)(A); 28 C.F.R. 16.3(a)(1)
- **Notes:** Federal requests must comply with each agency's published FOIA rules (so an agency may specify where/how to submit), but the statute itself requires no standard form. 28 CFR 16.3 shown is the DOJ rule, as an example of agency rules.

> (a)(3)(A) … upon any request for records which (i) reasonably describes such records and (ii) is made in accordance with published rules stating the time, place, fees (if any), and procedures to be followed, shall make the records promptly available to any person. | 28 C.F.R. 16.3(a)(1): All components have the capability to receive requests electronically either through email or a web portal.

### Sources read

- govinfo.gov USCODE-2024-title5 sec552 (2024 edition)
- uscode.house.gov (notice: current through Pub. L. 119-162; page text itself was not retrievable)
- eCFR 28 CFR 16.3


---

## 3. Texas Public Information Act (`us-tx`)
- **Citation:** Tex. Gov't Code ch. 552
- **Statute (official):** https://statutes.capitol.texas.gov/Docs/GV/htm/GV.552.htm
- **Guidance (official):** https://www.texasattorneygeneral.gov/sites/default/files/files/divisions/open-government/PIA-Handbook-2026.pdf
- **Accessed:** 2026-12-21
- **Verify flag:** **TRUE** - Statutory quotes are verbatim from the official Texas statutes PDF. The restart rule rests on City of Dallas v. Abbott as summarised by the Texas AG Handbook (official) - the case opinion itself was not read in full here. The AG Handbook applies the restart to the 10-business-day deadline to request an AG ruling (552.301); whether the same restart applies to the 552.221(d) production-certification date is an inference - confirm before the app auto-restarts both clocks.

### Response deadline

- **Length:** 10 business days
- **Clock starts:** after the date the information is requested (receipt by the officer for public information; statute counts 'after' that date)
- **What 'respond' means:** PRODUCE promptly; if you cannot produce within 10 business days you must certify that in writing and set a date and hour within a reasonable time. Separately: if withholding and seeking an AG decision, ask the AG and notify the requester within 10 business days, and send comments within 15 business days.
- **Citation:** Tex. Gov't Code 552.221(a), (d); 552.301(b), (d), (e)

> (a) An officer for public information of a governmental body shall promptly produce public information for inspection, duplication, or both on application by any person to the officer. In this subsection, "promptly" means as soon as possible under the circumstances, that is, within a reasonable time, without delay. … (d) If an officer for public information cannot produce public information for inspection or duplication within 10 business days after the date the information is requested under Subsection (a), the officer shall certify that fact in writing to the requestor and set a date and hour within a reasonable time when the information will be available for inspection or duplication.

### Acknowledgment

None found in the statute.

### Extensions

- **Length:** no fixed cap (business)
- **Conditions:**
  - cannot produce within 10 business days (no listed reasons; 'reasonable time' standard)
  - info in active use or in storage: certify in writing and set a date and hour (552.221(c))
- **Notice required:** yes
- **Notice content:** written certification that the information cannot be produced within 10 business days, and a date and hour within a reasonable time when it will be available
- **Citation:** Tex. Gov't Code 552.221(c), (d)

> (d) If an officer for public information cannot produce public information for inspection or duplication within 10 business days after the date the information is requested under Subsection (a), the officer shall certify that fact in writing to the requestor and set a date and hour within a reasonable time when the information will be available for inspection or duplication.

### Clarification

- **Effect on the clock:** `restarts`
- **Closes if no reply (days):** 61
- **Citation:** Tex. Gov't Code 552.222(b), (d), (e), (f), (g); City of Dallas v. Abbott, 304 S.W.3d 380 (Tex. 2010) (as cited in the Texas AG Public Information Handbook)
- **Notes:** AG Handbook: 'When a governmental body, acting in good faith, requests clarification or narrowing of an unclear or overbroad request, the ten business day period to request an attorney general ruling is measured from the date it receives the requestor's response to the request for clarification or narrowing.' (cites City of Dallas v. Abbott, 304 S.W.3d 380, 387 (Tex. 2010)). The statute itself says nothing about tolling; the restart rule is case law applied to the 552.301 AG-ruling deadline. Closing: request is withdrawn if no written response by the 61st day after the body SENDS the clarification request; the request must state the consequence; if the original request had a physical/mailing address, the clarification request must go by CERTIFIED MAIL to that address; if the original was emailed, email to the same/other requester-provided address suffices. 552.222(a) otherwise bars inquiries except proper identification. HB 4219 (2025) added 'no responsive information' and 'prior determination' notices within 10 business days (552.221(f), (g)).

> (b) If what information is requested is unclear to the governmental body, the governmental body may ask the requestor to clarify the request. If a large amount of information has been requested, the governmental body may discuss with the requestor how the scope of a request might be narrowed, but the governmental body may not inquire into the purpose for which information will be used. … (d) If by the 61st day after the date a governmental body sends a written request for clarification or discussion under Subsection (b) or an officer for public information or agent sends a written request for additional information under Subsection (c) the governmental body, officer for public information, or agent, as applicable, does not receive a written response from the requestor, the underlying request for public information is considered to have been withdrawn by the requestor. (e) A written request for clarification or discussion under Subsection (b) or a written request for additional information under Subsection (c) must include a statement as to the consequences of the failure by the requestor to timely respond to the request for clarification, discussion, or additional information.

### Already-published records

- **Referral allowed:** yes
- **Conditions:** Refer to an EXACT Internet location/URL on a website maintained by the governmental body, publicly accessible, where the requested information is identifiable and readily available. If the requestor prefers another manner (inspection or mailed copies), the body must supply it. If the URL is sent by e-mail, the e-mail must conspicuously say the requestor may nonetheless access the information by inspection or duplication or by US mail.
- **Citation:** Tex. Gov't Code 552.221(b-1), (b-2)

> (b-1) In addition to the methods of production described by Subsection (b), an officer for public information for a governmental body complies with Subsection (a) by referring a requestor to an exact Internet location or uniform resource locator (URL) address on a website maintained by the governmental body and accessible to the public if the requested information is identifiable and readily available on that website. If the person requesting the information prefers a manner other than access through the URL, the governmental body must supply the information in the manner required by Subsection (b).

### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**voluminous** - A governmental body may set reasonable monthly and yearly limits on staff time spent on one requestor without recovering cost: yearly limit not less than 36 hours (per fiscal year), monthly not less than 15 hours. Exemptions include news media/scholars/researchers (j) and elected officials (k). Once the cumulative limit is reached, the body must give a written cost estimate.

- Deadline effect: Written estimate due on or before the 10th day after the request (extendable by a written statement to on or before the 10th day after that statement). If the requestor does not pay or identify within 10 days after the statement, the request is treated as withdrawn (552.275(g)-(h)). A requestor with an unpaid earlier estimate need not be served on a new request until paid or withdrawn (e-1).
- Citation: Tex. Gov't Code 552.275(a), (b), (e), (f), (g), (h), (e-1)

> (a) A governmental body may establish reasonable monthly and yearly limits on the amount of time that personnel of the governmental body are required to spend producing public information for inspection or duplication by a requestor, or providing copies of public information to a requestor, without recovering its costs attributable to that personnel time. … (b) A yearly time limit established under Subsection (a) may not be less than 36 hours for a requestor during the 12-month period that corresponds to the fiscal year of the governmental body. A monthly time limit established under Subsection (a) may not be less than 15 hours for a requestor for a one-month period. … (e) … The written estimate must be provided to the requestor on or before the 10th day after the date on which the public information was requested.

**aggregation** - Time spent on requests submitted in a minor's name is added to the parent/guardian's cumulative time (552.275(c)); counties with the same designated officer may aggregate (a-1). No general rule combining different requests.

- Deadline effect: Feeds the 552.275 limits only.
- Citation: Tex. Gov't Code 552.275(a-1), (c)

> In determining whether a time limit established under Subsection (a) applies, any time spent complying with a request for public information submitted in the name of a minor, as defined by Section 101.003(a), Family Code, is to be included in the calculation of the cumulative amount of time spent complying with a request for public information by a parent, guardian, or other person who has control of the minor under a court order and with whom the minor resides, unless that parent, guardian, or other person establishes that another person submitted that request in the name of the minor.

**vexatious** - No vexatious/repeat-requester exclusion found in ch. 552 (only the 552.275 time limits above).


**bot** - None.


**frequently_requested** - None (only the website-referral option).


### Weekends and holidays

'Business day' excludes Saturdays, Sundays, national holidays (Gov't Code 662.003(a)) and state holidays (662.003(b)); optional holidays observed by the officer for public information; Friday before/Monday after a weekend holiday if the body observes it; and any day the body designates as a nonbusiness day under 552.0031(f) (administrative offices closed/minimum staffing, subject to that subsection's requirements). Working from an alternative work site does not change business-day status. Mailed requests with no provable receipt date are deemed received on the third business day after postmark (552.301(a-1)).

### Email / portal requests and forms

- **Email/portal valid:** yes
- **Agency may require its own form:** no
- **Citation:** Tex. Gov't Code 552.234
- **Notes:** Email is always a valid method, but a body that publishes ONE designated mailing and email address is not obliged to respond to requests sent elsewhere - so the app should store the designated address and the receipt date of the request at that address.

> (a) A person may make a written request for public information under this chapter only by delivering the request by one of the following methods to the applicable officer for public information or a person designated by that officer: (1) United States mail; (2) electronic mail; (3) hand delivery; or (4) any other appropriate method approved by the governmental body, including: (A) facsimile transmission; and (B) electronic submission through the governmental body's Internet website. … (d) A governmental body that posts the mailing address and electronic mail address designated by the governmental body under Subsection (c) on the governmental body's Internet website or that prints those addresses on the sign required to be displayed by the governmental body under Section 552.205 is not required to respond to a written request for public information unless the request is received: (1) at one of those addresses; (2) by hand delivery; or (3) by a method described by Subsection (a)(4) that has been approved by the governmental body.

### Sources read

- statutes.capitol.texas.gov GV.552 (PDF, published 2026-04-09; includes HB 4219 eff. 9-1-2025)
- Texas AG Public Information Act Handbook 2026
- City of Dallas v. Abbott, 304 S.W.3d 380 (Tex. 2010) - holding as quoted in the AG Handbook and FindLaw/Justia summaries; full opinion not independently read


---

## 4. Washington Public Records Act (`us-wa`)
- **Citation:** RCW 42.56
- **Statute (official):** https://app.leg.wa.gov/RCW/default.aspx?cite=42.56&full=true
- **Guidance (official):** https://app.leg.wa.gov/WAC/default.aspx?cite=44-14
- **Accessed:** 2026-12-21
- **Verify flag:** **TRUE** - Statutory quotes verbatim from app.leg.wa.gov. verify=true only because (1) the 30-day clarification close-out comes from advisory WAC model rules, not the statute; (2) 'business day' / receipt-day counting and the holiday list were not confirmed from an authoritative Washington source.

### Response deadline

- **Length:** 5 business days
- **Clock starts:** receipt of the request ('within five business days of receiving')
- **What 'respond' means:** INITIAL RESPONSE only: (a) provide the record; (b) provide an internet link to the specific records; (c) acknowledge + reasonable estimate of time; (d) acknowledge + ask for clarification of an unclear request + estimate if not clarified; or (e) deny. Production is then due by the estimate.
- **Citation:** RCW 42.56.520(1)

> Responses to requests for public records shall be made promptly by agencies, the office of the secretary of the senate, and the office of the chief clerk of the house of representatives. Within five business days of receiving a public record request, an agency, the office of the secretary of the senate, or the office of the chief clerk of the house of representatives must respond in one of the ways provided in this subsection (1):

### Acknowledgment

- **Length:** 5 business
- **Citation:** RCW 42.56.520(1)(c)

> Acknowledging that the agency, the office of the secretary of the senate, or the office of the chief clerk of the house of representatives has received the request and providing a reasonable estimate of the time the agency, the office of the secretary of the senate, or the office of the chief clerk of the house of representatives will require to respond to the request;

### Extensions

- **Length:** no fixed cap (business)
- **Conditions:**
  - need to clarify the intent of the request
  - to locate and assemble the information requested
  - to notify third persons or agencies affected by the request
  - to determine whether any of the information requested is exempt and that a denial should be made as to all or part of the request
- **Notice required:** yes
- **Notice content:** a 'reasonable estimate of the time' must be given in the 5-business-day initial response; the WAC model rules (advisory) say estimates can be revised when circumstances change but unwarranted serial extensions are improper; records may be released on a partial or installment basis (RCW 42.56.080(2))
- **Citation:** RCW 42.56.520(1)(c), (2); RCW 42.56.080(2)

> (2) Additional time required to respond to a request may be based upon the need to clarify the intent of the request, to locate and assemble the information requested, to notify third persons or agencies affected by the request, or to determine whether any of the information requested is exempt and that a denial should be made as to all or part of the request.

### Clarification

- **Effect on the clock:** `pauses`
- **Closes if no reply (days):** 30
- **Citation:** RCW 42.56.520(1)(d), (2), (3)(a)-(b); WAC 44-14-04003(8) (advisory model rule)
- **Notes:** There is no fixed tolling clock: the 5-business-day clock is SATISFIED by sending the clarification-request acknowledgment (520(1)(d)), after which the agency may take additional time while awaiting clarification (520(2); WAC 44-14-04003(8)). Only a wholly unclear request may be dropped if the requestor does not respond; clear portions must still be answered. The '30 days' close-out is NOT in the statute - it is from the AG's advisory model rule WAC 44-14-04003(8): 'If the requestor does not respond to the agency's request for a clarification within 30 days of the agency's request or other specified time, the agency may consider the request abandoned' (send a closing letter). WAC also warns an agency may seek clarification only when the request is objectively unclear.

> (3)(a) In acknowledging receipt of a public record request that is unclear, an agency, the office of the secretary of the senate, or the office of the chief clerk of the house of representatives may ask the requestor to clarify what information the requestor is seeking. (b) If the requestor fails to respond to an agency request to clarify the request, and the entire request is unclear, the agency, the office of the secretary of the senate, or the office of the chief clerk of the house of representatives need not respond to it. Otherwise, the agency must respond, pursuant to this section, to those portions of the request that are clear.

### Already-published records

- **Referral allowed:** yes
- **Conditions:** A valid FIRST response (within 5 business days) is to give the internet address and link on the agency's website to the SPECIFIC records requested. If the requester says they cannot access the records through the internet, the agency must provide copies or let them view copies on an agency computer.
- **Citation:** RCW 42.56.520(1)(b)

> Providing an internet address and link on the agency's website to the specific records requested, except that if the requester notifies the agency that he or she cannot access the records through the internet, then the agency must provide copies of the record or allow the requester to view copies using an agency computer;

### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**bot** - Agency may deny a 'bot request' (a request the agency reasonably believes was automatically generated by a computer program or script) that is one of multiple requests from the requestor within a 24-hour period, if the agency establishes that responding would cause excessive interference with other essential agency functions.

- Deadline effect: Denial must still be given in the 5-business-day initial response with written reasons (520(1)(e), (4)); no tolling.
- Citation: RCW 42.56.080(3)

> An agency may deny a bot request that is one of multiple requests from the requestor to the agency within a twenty-four hour period, if the agency establishes that responding to the multiple requests would cause excessive interference with other essential functions of the agency. For purposes of this subsection, "bot request" means a request for public records that an agency reasonably believes was automatically generated by a computer program or script.

**burdensome** - A request for all or substantially all records of an agency is not a valid request, but 'all records on a topic/keyword/name' is valid. Agencies may NOT deny a request solely because it is overbroad; they respond on an installment basis instead.

- Deadline effect: No pause; agency gives estimate and releases in installments.
- Citation: RCW 42.56.080(1)(a), (2)

> A request for all or substantially all records prepared, owned, used, or retained by an agency is not a valid request for identifiable records under this chapter, provided that a request for all records regarding a particular topic or containing a particular keyword or name shall not be considered a request for all of an agency's records. … Agencies shall not deny a request for identifiable public records solely on the basis that the request is overbroad.

**vexatious** - No vexatious/repeat-requester rule in the general request provisions (RCW 42.56.080). Agencies 'shall not distinguish among persons requesting records'.

- Citation: RCW 42.56.080(2)

> Agencies shall not distinguish among persons requesting records, and such persons shall not be required to provide information as to the purpose for the request except to establish whether inspection and copying would violate RCW 42.56.070(8) or 42.56.240(14), or other statute which exempts or prohibits disclosure of specific information or records to certain persons.

**aggregation** - No statutory rule combining requests; agencies commonly treat each request separately (not verified).


### Weekends and holidays

The Act says 'business days' without defining them. Use weekdays excluding Washington legal holidays (RCW 1.16.050 - not read here). Day-of-receipt counting is not stated in the statute.

### Email / portal requests and forms

- **Email/portal valid:** yes
- **Agency may require its own form:** no
- **Citation:** RCW 42.56.080(2)
- **Notes:** An agency may RECOMMEND but not require its form.

> Agencies shall honor requests received in person during an agency's normal office hours, or by mail or email, for identifiable public records unless exempted by provisions of this chapter. No official format is required for making a records request; however, agencies may recommend that requestors submit requests using an agency provided form or web page.

### Sources read

- app.leg.wa.gov RCW 42.56 (full chapter; 42.56.080 last amended 2023 c 67; 42.56.520 last amended 2017 c 303)
- app.leg.wa.gov WAC 44-14-04002, 44-14-04003 (Attorney General model rules, advisory)


---

## 5. Freedom of Information Act 2000 (United Kingdom) (`uk`)
- **Citation:** Freedom of Information Act 2000 (c. 36)
- **Statute (official):** https://www.legislation.gov.uk/ukpga/2000/36/section/10
- **Guidance (official):** https://ico.org.uk/for-organisations/foi/guide-to-managing-an-foi-request/timescales/
- **Accessed:** 2026-12-21
- **Verify flag:** false - Statute text read on legislation.gov.uk. Guidance items to confirm if relied on: (1) the exact paragraph number of the s.45 Code 'two months' wait-before-closing guidance (cited as 2.9 by ICO from the 2018 Code - a newer Code may renumber); (2) the ICO 'normally no more than 20 extra working days' public-interest extension (from ICO search snippet; full page blocked by Cloudflare). Scotland has a separate Act (FOI(S)A 2002) - not covered. EIR 2004 (environmental information) has different rules (e.g. 2-month extension for complex requests) - not covered.

### Response deadline

- **Length:** 20 working days
- **Clock starts:** day after receipt: 'date of receipt' = day the authority receives the request OR, if later, the day it receives the further information needed under s.1(3); ICO counts the first working day after receipt as day 1
- **What 'respond' means:** comply with s.1(1) - confirm/deny whether the information is held AND communicate it - or issue a refusal notice (s.17) within the same period
- **Citation:** FOIA 2000 s.10(1), (6)

> (1) Subject to subsections (2) and (3), a public authority must comply with section 1(1) promptly and in any event not later than the twentieth working day following the date of receipt. … (6) In this section— “the date of receipt” means— (a) the day on which the public authority receives the request for information, or (b) if later, the day on which it receives the information referred to in section 1(3); “working day” means any day other than a Saturday, a Sunday, Christmas Day, Good Friday or a day which is a bank holiday under the Banking and Financial Dealings Act 1971 in any part of the United Kingdom.

### Acknowledgment

None found in the statute.

### Extensions

- **Length:** 20 working
- **Conditions:**
  - ONLY where a qualified exemption / public-interest test (s.2(1)(b)/(2)(b)) is being considered: 'such time as is reasonable in the circumstances' (s.10(3)); ICO and the s.45 Code say normally no more than an additional 20 working days (40 in total)
  - a fees notice (s.9): working days from the day the fees notice is given until the fee is received are DISREGARDED (s.10(2))
  - no general right to extend for volume or complexity
- **Notice required:** yes
- **Notice content:** a s.17(1)/(2) notice must still be given within the 20 working days stating the exemption and (if no decision reached) an estimate of the date by which the public-interest decision will be reached
- **Citation:** FOIA 2000 s.10(2), (3); s.17(1)-(2); ICO guidance

> (3) If, and to the extent that— (a) section 1(1)(a) would not apply if the condition in section 2(1)(b) were satisfied, or (b) section 1(1)(b) would not apply if the condition in section 2(2)(b) were satisfied, the public authority need not comply with section 1(1)(a) or (b) until such time as is reasonable in the circumstances; but this subsection does not affect the time by which any notice under section 17(1) must be given.

### Clarification

- **Effect on the clock:** `clock_starts_on_receipt`
- **Closes if no reply (days):** 60
- **Citation:** FOIA 2000 s.1(3); s.10(6)(b); s.16; ICO 'Interpreting and clarifying requests'; s.45 Code of Practice (as quoted by ICO)
- **Notes:** The 20-working-day clock does not START until the clarification is received (s.10(6)(b)); ICO: a clarified request is treated as a new request and the clock starts the day after the clarification arrives. The authority must ask as soon as possible and within the 20 working days. ICO quotes the s.45 Code (para 2.9 in the 2018 edition as cited by ICO): 'Letters should make clear that if no response is received the request will be considered closed by the public authority. Two months would be an appropriate length of time to wait to receive clarification before closing a request.' ICO also says an authority is not expected to offer advice and assistance a second time, and must still consider any information it can identify on an objective reading.

> (3) Where a public authority— (a) reasonably requires further information in order to identify and locate the information requested, and (b) has informed the applicant of that requirement, the authority is not obliged to comply with subsection (1) unless it is supplied with that further information.

### Already-published records

- **Referral allowed:** yes
- **Conditions:** Information 'reasonably accessible to the applicant otherwise than under section 1' is exempt (absolute; no public-interest test). Accessible only on payment still counts; information available from the authority itself on request does NOT count unless made available under its publication scheme. The authority must still issue a refusal notice (s.17(1)) within the 20 working days citing s.21 and (per ICO/s.16 advice-and-assistance) say where it can be found.
- **Citation:** FOIA 2000 s.21; s.17(1)

> (1) Information which is reasonably accessible to the applicant otherwise than under section 1 is exempt information. (2) For the purposes of subsection (1)— (a) information may be reasonably accessible to the applicant even though it is accessible only on payment, and (b) information is to be taken to be reasonably accessible to the applicant if it is information which the public authority or any other person is obliged by or under any enactment to communicate (otherwise than by making the information available for inspection) to members of the public on request, whether free of charge or on payment.

### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**vexatious** - No obligation to comply with a vexatious request. Authority must give a notice stating that s.14 applies within 20 working days, except it need not do so again for a later request if it already did so for a previous one and a further notice would be unreasonable (s.17(6)).

- Deadline effect: No substantive response owed; s.17(5) notice due within the 20-working-day limit.
- Citation: FOIA 2000 s.14(1); s.17(5)-(6)

> (1) Section 1(1) does not oblige a public authority to comply with a request for information if the request is vexatious.

**vexatious** - REPEATED requests: no obligation to comply with an identical or substantially similar request from the same person after the authority has already complied, unless a reasonable interval has elapsed.

- Deadline effect: Same s.17(5) notice rule; applies only after the earlier request was COMPLIED with.
- Citation: FOIA 2000 s.14(2)

> (2) Where a public authority has previously complied with a request for information which was made by any person, it is not obliged to comply with a subsequent identical or substantially similar request from that person unless a reasonable interval has elapsed between compliance with the previous request and the making of the current request.

**burdensome** - Cost limit: no obligation to comply if estimated cost of complying exceeds the 'appropriate limit': GBP 600 for central government bodies listed in Part I of Schedule 1, GBP 450 for all other authorities; only time spent determining whether held, locating, retrieving and extracting counts, at GBP 25 per person per hour (24 hours / 18 hours).

- Deadline effect: Refusal notice under s.17(5) within 20 working days; s.16 duty to advise on narrowing.
- Citation: FOIA 2000 s.12(1); SI 2004/3244 regs 3(2)-(3), 4(3)-(4)

> (2) In the case of a public authority which is listed in Part I of Schedule 1 to the 2000 Act, the appropriate limit is £600. (3) In the case of any other public authority, the appropriate limit is £450. [SI 2004/3244 reg 3] | (4) … those costs are to be estimated at a rate of £25 per person per hour. [reg 4(4)]

**aggregation** - For the cost limit, two or more requests are treated as one (total cost compared with the limit) if made by one person, or by different persons who appear to be acting in concert or in pursuance of a campaign, AND they relate to the same or similar information AND are received within any period of 60 consecutive working days.

- Deadline effect: Each request still needs its own s.17(5) notice within 20 working days.
- Citation: FOIA 2000 s.12(4); SI 2004/3244 reg 5

> 5.—(1) … where two or more requests for information to which section 1(1) of the 2000 Act would, apart from the appropriate limit, to any extent apply, are made to a public authority— (a) by one person, or (b) by different persons who appear to the public authority to be acting in concert or in pursuance of a campaign, the estimated cost of complying with any of the requests is to be taken to be the total costs which may be taken into account by the authority, under regulation 4, of complying with all of them. (2) This regulation applies in circumstances in which– (a) the two or more requests referred to in paragraph (1) relate, to any extent, to the same or similar information, and (b) those requests are received by the public authority within any period of sixty consecutive working days.

**bot** - None.


**frequently_requested** - Publication schemes (s.19, not read here) - information in the scheme counts as reasonably accessible under s.21(3).

- Citation: FOIA 2000 s.21(3)

> information which is held by a public authority and does not fall within subsection (2)(b) is not to be regarded as reasonably accessible to the applicant merely because the information is available from the public authority itself on request, unless the information is made available in accordance with the authority’s publication scheme and any payment required is specified in, or determined in accordance with, the scheme.

### Weekends and holidays

Working day = any day other than Saturday, Sunday, Christmas Day, Good Friday, or a bank holiday under the Banking and Financial Dealings Act 1971 in ANY part of the UK (so a Scottish/Northern Irish bank holiday also stops the clock for English authorities). First working day after receipt is day 1 (ICO). The s.10 time limits are modified for some authorities by SI 2004/3364, SI 2009/1369 and SI 2010/2768 (listed in the s.10 'Modifications' notes; not read).

### Email / portal requests and forms

- **Email/portal valid:** yes
- **Agency may require its own form:** no
- **Citation:** FOIA 2000 s.8
- **Notes:** Email and web-form text both qualify; the Act prescribes no form.

> (1) In this Act any reference to a “request for information” is a reference to such a request which— (a) is in writing, (b) states the name of the applicant and an address for correspondence, and (c) describes the information requested. (2) For the purposes of subsection (1)(a), a request is to be treated as made in writing where the text of the request— (a) is transmitted by electronic means, (b) is received in legible form, and (c) is capable of being used for subsequent reference.

### Sources read

- legislation.gov.uk FOIA 2000 ss.1, 8, 10, 12, 14, 16, 17, 21 (revised text incl. changes to 30.9.2026)
- legislation.gov.uk SI 2004/3244 regs 3-5
- ICO: Interpreting and clarifying requests (via cy.ico.org.uk mirror); ICO Timescales; ICO time-limits/public-interest extension guidance (search result)


---

## 6. California Public Records Act (`us-ca`)
- **Citation:** Cal. Gov. Code 7920.000 et seq.
- **Statute (official):** https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=GOV&sectionNum=7922.535
- **Guidance (official):** https://oag.ca.gov/government
- **Accessed:** 2026-12-21
- **Verify flag:** **TRUE** - (1) AB 1821 effective date (1 Jan 2027) and transition for requests pending at the change come from secondary sources - confirm on leginfo (chaptered text/'effective date' in the bill history). (2) 'Business days' is undefined in the retrieved Gov. Code text; confirm how holidays are treated. (3) Weekend/holiday rule for calendar days (CCP 12a) unconfirmed. (4) Absence of vexatious/repeat/clarification-tolling rules is a negative finding after reading only the main response sections. (5) Submission/form rules not checked.

### Response deadline

- **Length:** 10 calendar days
- **Clock starts:** receipt of the request ('within 10 days from receipt')
- **What 'respond' means:** DETERMINE whether the request seeks disclosable public records in the agency's possession and promptly notify the requester of the determination and reasons; if disclosable, also state the estimated date and time the records will be made available (decision + estimate, not production)
- **Citation:** Cal. Gov. Code 7922.535(a) (in force until 31 Dec 2026)

> (a) Each agency, upon a request for a copy of records, shall, within 10 days from receipt of the request, determine whether the request, in whole or in part, seeks copies of disclosable public records in the possession of the agency and shall promptly notify the person making the request of the determination and the reasons therefor. If the agency determines that the request seeks disclosable public records, the agency shall also state the estimated date and time when the records will be made available.

### UPCOMING CHANGE (effective 2027-01-01)

AB 1821 (Stats. 2026, ch. 899, approved by the Governor and filed 30 Sept 2026) changes s.7922.535 from 10 / 14 CALENDAR days to 10 / 14 BUSINESS days. The app must date-version this rule: requests received on or before 2026-12-31 vs on or after 2027-01-01 (transition: confirm which date controls - receipt date is the natural reading but the chaptered text should be checked).

> (a) Each agency, upon a request for a copy of records, shall, within 10 business days from receipt of the request, determine whether the request, in whole or in part, seeks copies of disclosable public records in the possession of the agency … (b) … The notice shall not specify a date that would result in an extension for more than 14 business days.

Quote is from the chaptered bill text as retrieved from leginfo.legislature.ca.gov (billTextClient AB 1821, header 'CHAPTERED / CHAPTER 899 / Approved by Governor September 30, 2026'). The 1 Jan 2027 effective date is from law-firm alerts (Kronick Moskovitz; LCW) - the statute is non-urgency so default effective date is 1 Jan 2027; verify.

### Acknowledgment

None found in the statute.

### Extensions

- **Length:** 14 calendar (business days from 2027-01-01)
- **Measured from:** the notice may not specify a date resulting in an extension of more than 14 days (i.e. up to 14 additional days)
- **Conditions:**
  - need to search for and collect records from field facilities or separate establishments
  - need to search for, collect and examine a voluminous amount of separate and distinct records demanded in a single request
  - need for consultation with another agency or components having substantial interest
  - need to compile data, write a program, or construct a computer report to extract data
  - NEW 1-1-2026 (AB 370): inability to access electronic servers/systems because of a cyberattack (applies only until access is regained; does not excuse records stored elsewhere or in non-electronic form)
  - need to search/collect/examine records during a Governor-proclaimed state of emergency that directly affects the agency's ability to respond (not for records created during and related to the emergency)
- **Notice required:** yes
- **Notice content:** written notice from the head of the agency or a designee setting forth the reasons for the extension and the date on which a determination is expected to be dispatched
- **Citation:** Cal. Gov. Code 7922.535(b), (c)(1)-(6)

> (b) In unusual circumstances, the time limit prescribed in this article and Article 1 (commencing with Section 7922.500) may be extended by written notice from the head of the agency or a designee to the person making the request, setting forth the reasons for the extension and the date on which a determination is expected to be dispatched. The notice shall not specify a date that would result in an extension for more than 14 days.

### Clarification

- **Effect on the clock:** `none`
- **Citation:** Cal. Gov. Code 7922.600(a)-(b)
- **Notes:** The CPRA imposes a duty to assist (and bars no clarification outreach) but contains NO provision tolling or restarting the 10-day determination period, and no auto-close period. The agency should send its determination (or extension notice) within the 10-day period even while it seeks clarification.

> (a) When a member of the public requests to inspect a public record or obtain a copy of a public record, the public agency, in order to assist the member of the public make a focused and effective request that reasonably describes an identifiable record or records, shall do all of the following, to the extent reasonable under the circumstances: (1) Assist the member of the public to identify records and information that are responsive to the request or to the purpose of the request, if stated. (2) Describe the information technology and physical location in which the records exist. (3) Provide suggestions for overcoming any practical basis for denying access to the records or information sought. (b) The requirements of paragraph (1) of subdivision (a) shall be deemed to have been satisfied if the public agency is unable to identify the requested information after making a reasonable effort to elicit additional clarifying information from the requester that will help identify the record or records.

### Already-published records

- **Referral allowed:** yes
- **Conditions:** Agency may satisfy a request by directing the requester to the location on its website where the record is posted. If the requester then says they cannot access or reproduce the record from the website, the agency must promptly provide a copy.
- **Citation:** Cal. Gov. Code 7922.545

> (a) In addition to maintaining public records for public inspection during its office hours, a public agency may comply with Section 7922.525 by posting any public record on its internet website and, in response to a request for a public record posted on the internet website, directing a member of the public to the location on the internet website where the public record is posted. (b) However, if after the public agency directs a member of the public to the internet website, the member of the public requesting the public record requests a copy of the public record due to an inability to access or reproduce the public record from the internet website, the public agency shall promptly provide a copy of the public record pursuant to subdivision (a) of Section 7922.530.

### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**voluminous** - No voluminous/commercial/recurrent category. A request for a voluminous amount of separate and distinct records demanded in a single request is an 'unusual circumstance' allowing the extension.

- Deadline effect: Up to 14 additional days (14 business days from 2027-01-01).
- Citation: Cal. Gov. Code 7922.535(c)(2)

> (2) The need to search for, collect, and appropriately examine a voluminous amount of separate and distinct records that are demanded in a single request.

**vexatious** - None found in the CPRA articles read (7922.525-.545, .600). Not exhaustively searched.


**bot** - None found.


**aggregation** - None found.


### Weekends and holidays

Until 31 Dec 2026 the periods are CALENDAR days (weekends and holidays count) - 'days' is not qualified in 7922.535. California's Code of Civil Procedure 12a extends a period ending on a holiday to the next day that is not a holiday (text from a FindLaw copy; whether it covers weekends and applies to the CPRA was not confirmed). From 2027-01-01 the statute says 'business days'; the Government Code text retrieved does not define the term.

### Email / portal requests and forms

- **Email/portal valid:** not verified
- **Agency may require its own form:** not verified
- **Notes:** Not verified in this pass (the 7922.530 page could not be retrieved).


### Sources read

- leginfo.legislature.ca.gov Gov. Code 7922.525, 7922.535 (as amended by Stats. 2025 ch. 34, eff. 1-1-2026), 7922.545, 7922.600
- leginfo.legislature.ca.gov AB 1821 chaptered text (ch. 899, approved 9-30-2026)
- Kronick Moskovitz, LCW law-firm alerts on AB 1821 (secondary)


---

## 7. New York Freedom of Information Law (`us-ny`)
- **Citation:** N.Y. Public Officers Law 84-90
- **Statute (official):** https://www.nysenate.gov/legislation/laws/PBO/89
- **Guidance (official):** https://opengovernment.ny.gov/freedom-information-law
- **Accessed:** 2026-12-21
- **Verify flag:** **TRUE** - Statute and regulation text verbatim. verify=true because: (1) the clarification effect is an interpretation (no express tolling rule - confirm with Committee on Open Government advisory opinions); (2) business-day counting under the General Construction Law was not checked; (3) whether agencies may require their own request form was not confirmed.

### Response deadline

- **Length:** 5 business days
- **Clock starts:** receipt of a written request for a record reasonably described
- **What 'respond' means:** ONE OF THREE: make the record available, deny in writing, or furnish a written acknowledgement with a statement of the approximate date (reasonable under the circumstances) when the request will be granted or denied
- **Citation:** N.Y. Pub. Off. Law 89(3)(a); 21 NYCRR 1401.5(c)

> Each entity subject to the provisions of this article, within five business days of the receipt of a written request for a record reasonably described, shall make such record available to the person requesting it, deny such request in writing or furnish a written acknowledgement of the receipt of such request and a statement of the approximate date, which shall be reasonable under the circumstances of the request, when such request will be granted or denied, including, where appropriate, a statement that access to the record will be determined in accordance with subdivision five of this section.

### Acknowledgment

- **Length:** 5 business
- **Citation:** N.Y. Pub. Off. Law 89(3)(a); 21 NYCRR 1401.5(c)(3)

> (3) acknowledging the receipt of a request in writing, including an approximate date when the request will be granted or denied in whole or in part, which shall be reasonable under the circumstances of the request and shall not be more than twenty business days after the date of the acknowledgment, or if it is known that circumstances prevent disclosure within twenty business days from the date of such acknowledgment, providing a statement in writing stating the reason for inability to grant the request within that time and a date certain, within a reasonable period under the circumstances of the request, when the request will be granted in whole or in part;

### Extensions

- **Length:** no fixed cap (business)
- **Conditions:**
  - approximate date in the acknowledgement must be reasonable (regs: normally not more than 20 business days after the acknowledgement)
  - if circumstances prevent disclosure within 20 business days of the acknowledgement: written reason AND a date certain within a reasonable period
  - reasonableness factors (21 NYCRR 1401.5(d)): volume, ease/difficulty locating, complexity, need to review for exemptions, number of requests received
- **Notice required:** yes
- **Notice content:** written statement of the reason for the inability to grant within 20 business days and a date certain
- **Citation:** N.Y. Pub. Off. Law 89(3)(a); 21 NYCRR 1401.5(c)(3)-(4), (d)

> If an agency determines to grant a request in whole or in part, and if circumstances prevent disclosure to the person requesting the record or records within twenty business days from the date of the acknowledgement of the receipt of the request, the agency shall state, in writing, both the reason for the inability to grant the request within twenty business days and a date certain within a reasonable period, depending on the circumstances, when the request will be granted in whole or in part.

### Clarification

- **Effect on the clock:** `clock_starts_on_receipt`
- **Citation:** N.Y. Pub. Off. Law 89(3)(a) ('a record reasonably described'); 21 NYCRR 1401.5(c)(1)
- **Notes:** Within the 5 business days the agency may respond that the request (or a portion) does not reasonably describe the records, with direction on how to fix it - that counts as a timely response. The statutory clock is triggered by a request 'reasonably described', so a corrected request is in practice a fresh request. The Committee on Open Government's FOIL page says 'If the request is too vague to answer, the agency must seek clarification of the request'. No statutory pause/restart rule or no-reply close-out period was found.

> (1) informing a person requesting records that the request or portion of the request does not reasonably describe the records sought, including direction, to the extent possible, that would enable that person to request records reasonably described;

### Already-published records

- **Referral allowed:** yes
- **Conditions:** If the agency maintains the requested records on the internet, its response must inform the requester that the records are accessible via the internet AND in printed form (on paper or other medium) - i.e. the requester may still ask for a paper/other copy.
- **Citation:** 21 NYCRR 1401.5(b)

> (b) When an agency maintains requested records on the internet, a response shall inform a requester that the records are accessible via the internet and in printed form either on paper or other information storage medium.

### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**burdensome** - An agency may NOT deny a request on the basis that it is voluminous, or that locating/reviewing/copying is burdensome because of insufficient staffing or any other basis, if the agency may engage an outside professional service (cost recoverable from the requester).

- Deadline effect: No pause; agency must still acknowledge in 5 business days and give a reasonable date.
- Citation: N.Y. Pub. Off. Law 89(3)(a)

> An agency shall not deny a request on the basis that the request is voluminous or that locating or reviewing the requested records or providing the requested copies is burdensome because the agency lacks sufficient staffing or on any other basis if the agency may engage an outside professional service to provide copying, programming or other services required to provide the copy, the costs of which the agency may recover pursuant to paragraph (c) of subdivision one of section eighty-seven of this article.

**commercial** - For lists of names and addresses only, the agency may require a written certification that the lists will not be used for solicitation or fund-raising nor sold/given to others for that purpose.

- Deadline effect: None stated.
- Citation: N.Y. Pub. Off. Law 89(3)(a)

> An agency may require a person requesting lists of names and addresses to provide a written certification that such person will not use such lists of names and addresses for solicitation or fund-raising purposes and will not sell, give or otherwise make available such lists of names and addresses to any other person for the purpose of allowing that person to use such lists of names and addresses for solicitation or fund-raising purposes.

**vexatious** - None in the statute.


**bot** - None.


**aggregation** - None found.


### Weekends and holidays

Business days (not defined in POL 89). Failure to acknowledge in 5 business days, to give a reasonable approximate date, or to grant by the stated date is a constructive denial that may be appealed within 30 days (89(4)(a); 21 NYCRR 1401.5(e)). New York's General Construction Law (ss.20, 25-a) governs counting and weekend/holiday roll-over - not read here.

### Email / portal requests and forms

- **Email/portal valid:** yes
- **Agency may require its own form:** not verified
- **Citation:** N.Y. Pub. Off. Law 89(3)(b), (c); 21 NYCRR 1401.5(a)
- **Notes:** Whether an agency may REQUIRE its own form was not verified - 89(3)(b) speaks of forms 'to the extent practicable'.

> (b) All entities shall, provided such entity has reasonable means available, accept requests for records submitted in the form of electronic mail and shall respond to such requests by electronic mail, using forms, to the extent practicable, consistent with the form or forms developed by the committee on open government pursuant to subdivision one of this section and provided that the written requests do not seek a response in some other form. (c) Each state agency … that maintains a website shall ensure its website provides for the online submission of a request for records pursuant to this article. | 21 NYCRR 1401.5(a): An agency may require that a request be made in writing or may make records available upon oral request.

### Sources read

- nysenate.gov PBO 89 (Open Legislation)
- opengovernment.ny.gov FOIL page (21 NYCRR Part 1401 text) and 'Explanation of Time Limits for Response'


---

## 8. Florida Public Records Act (Chapter 119) (`us-fl`)
- **Citation:** Fla. Stat. ch. 119
- **Statute (official):** https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0100-0199/0119/0119.html
- **Guidance (official):** https://www.myfloridalegal.com/sites/default/files/government-in-the-sunshine-manual.pdf
- **Accessed:** 2026-12-21
- **Verify flag:** **TRUE** - No numeric deadline exists, so every Florida date in the app must be a configurable internal target. Not verified: whether agencies may require written requests or forms; the effect of 2025-26 legislative changes to ch. 119 after the Manual's Oct 1, 2024 cutoff (statute page read was current as of 2026 but not diffed); the 5-business-day pre-suit notice in s.119.12 (not read).

### Response deadline

- **Length:** no fixed number of days
- **Clock starts:** no statutory clock; 'promptly' from receipt
- **What 'respond' means:** acknowledge promptly and respond in good faith (including reasonable efforts to find out whether the record exists and where); produce within a reasonable time
- **Citation:** Fla. Stat. 119.07(1)(a), (c)

> (c) A custodian of public records and his or her designee must acknowledge requests to inspect or copy records promptly and respond to such requests in good faith. A good faith response includes making reasonable efforts to determine from other officers or employees within the agency whether such a record exists and, if so, the location at which the record can be accessed.

### Acknowledgment

- **Length:** no numeric period
- **Citation:** Fla. Stat. 119.07(1)(c)
- **Notes:** 'Promptly' - no number of days. Treat any default day count in the app as a configurable internal target, not a statutory deadline.

> A custodian of public records and his or her designee must acknowledge requests to inspect or copy records promptly

### Extensions

None.

### Clarification

- **Effect on the clock:** `none`
- **Citation:** Fla. Stat. 119.07(1) (silent); AG Government-in-the-Sunshine Manual (2025 ed.), 'Unjustified delay'
- **Notes:** Chapter 119 has no clarification, tolling or close-out provision. Delay is permitted only for limited reasons (determining whether records exist, exemption review/redaction, unpaid fees under 119.07(4)); unjustified delay can itself be an unlawful refusal.

> The Public Records Act does not contain a specific time limit (such as 24 hours or 10 days) for compliance with public records requests. However, “delay in making public records available is permissible under very limited circumstances.” … the only delay in producing records permitted under Ch. 119, F.S., “is the limited reasonable time allowed the custodian to retrieve the record and delete those portions of the record the custodian asserts are exempt.” [Sunshine Manual, citing Promenade D’Iberville, LLC v. Sundy, 145 So. 3d 980, 983 (Fla. 1st DCA 2014) and Tribune Co. v. Cannella, 458 So. 2d 1075, 1078 (Fla. 1984)]

### Already-published records

- **Referral allowed:** no
- **Conditions:** Chapter 119 contains no website-referral provision. The Sunshine Manual states that availability from other sources is not a ground to refuse: a requester need not first try those sources.
- **Citation:** AG Government-in-the-Sunshine Manual (2025 ed.) citing Warden v. Bennett, 340 So. 2d 977, 979 (Fla. 2d DCA 1976)

> If information contained in the public record is available from other sources, a person seeking access to the record is not required to make an unsuccessful attempt to obtain the information from those sources as a condition precedent to gaining access to the public records.

### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**voluminous** - If the nature or volume of records requires extensive use of information technology resources or extensive clerical or supervisory assistance, the agency may charge, in addition to actual duplication cost, a reasonable special service charge based on actual cost incurred.

- Deadline effect: No statutory pause; the Manual says an unpaid required fee is one permitted reason for delay.
- Citation: Fla. Stat. 119.07(4)(d)

> If the nature or volume of public records requested to be inspected or copied pursuant to this subsection is such as to require extensive use of information technology resources or extensive clerical or supervisory assistance by personnel of the agency involved, or both, the agency may charge, in addition to the actual cost of duplication, a special service charge, which shall be reasonable and shall be based on the cost incurred for such extensive use of information technology resources or the labor cost of the personnel providing the service that is actually incurred by the agency or attributable to the agency for the clerical and supervisory assistance required, or both.

**vexatious** - None in ch. 119 (the Sunshine Manual search for 'vexatious' returned no hit).


**bot** - None.


**aggregation** - None found.


### Weekends and holidays

No statutory days to count. Any numeric target in the app is internal.

### Email / portal requests and forms

- **Email/portal valid:** not verified
- **Agency may require its own form:** not verified
- **Citation:** Fla. Stat. 119.07(1)(a)
- **Notes:** Chapter 119 does not itself regulate request format. The Manual's 'written request' / 'sufficient specificity' passage was found only for JUDICIAL records (Fla. R. Gen. Prac. & Jud. Admin. 2.420), not agencies - so no verified rule on form or written-request requirements for agencies.

> Every person who has custody of a public record shall permit the record to be inspected and copied by any person desiring to do so, at any reasonable time, under reasonable conditions, and under supervision by the custodian of the public records.

### Sources read

- leg.state.fl.us Ch. 119 (Copyright 1995-2026 Florida Legislature page)
- Florida AG Government-in-the-Sunshine Manual (2025 edition; law as of Oct 1, 2024)


---

## 9. New Mexico Inspection of Public Records Act (`us-nm`)
- **Citation:** NMSA 1978, 14-2-1 et seq.
- **Statute (official):** https://nmonesource.com/nmos/nmsa/en/item/4425/index.do
- **Guidance (official):** https://nmdoj.gov/wp-content/uploads/NMDOJ-IPRA-Guide-Ninth-Edition-25.03.21.pdf
- **Accessed:** 2026-12-21
- **Verify flag:** **TRUE** - Statute text was read from the NM Attorney General's compliance guide (9th ed., March 2025), not directly from nmonesource.com (JavaScript-only). A task force recommended IPRA changes in Oct 2026 for future sessions; no enacted 2026 amendment was found but this was not exhaustively checked. Day-counting (calendar vs weekend/holiday roll-over) needs confirmation.

### Response deadline

- **Length:** 15 calendar (per NM DOJ guide sample letters: '15 calendar days') days
- **Clock starts:** receipt of the written request by the office of the custodian
- **What 'respond' means:** PERMIT INSPECTION immediately or as soon as practicable, not later than 15 days; a request not permitted within 15 days may be deemed denied. (If not permitted within 3 business days, send the written explanation described under 'acknowledgment'.)
- **Citation:** NMSA 1978, 14-2-8(D); 14-2-11(A)

> A custodian receiving a written request shall permit the inspection immediately or as soon as is practicable under the circumstances, but not later than fifteen days after receiving a written request.

### Acknowledgment

- **Length:** 3 business
- **Citation:** NMSA 1978, 14-2-8(D)
- **Notes:** The NM DOJ guide calls this the 'Three-Day Letter'.

> If the inspection is not permitted within three business days, the custodian shall explain in writing when the records will be available for inspection or when the public body will respond to the request. The three day period shall not begin until the written request is delivered to the office of the custodian.

### Extensions

- **Length:** no fixed cap (calendar)
- **Conditions:**
  - custodian determines the written request is 'excessively burdensome or broad' (not defined)
- **Notice required:** yes
- **Notice content:** written notification within 15 days of receipt that additional time will be needed to respond; requester may deem the request denied if inspection is not permitted within a reasonable period
- **Citation:** NMSA 1978, 14-2-10

> If a custodian determines that a written request is excessively burdensome or broad, an additional reasonable period of time shall be allowed to comply with the request. The custodian shall provide written notification to the requester within fifteen days of receipt of the request that additional time will be needed to respond to the written request. The requester may deem the request denied and may pursue the remedies available pursuant to the Inspection of Public Records Act if the custodian does not permit the records to be inspected in a reasonable period of time.

### Clarification

- **Effect on the clock:** `none`
- **Citation:** NMSA 1978, 14-2-8(C); NM DOJ IPRA Compliance Guide (9th ed.), commentary on 14-2-8(C)
- **Notes:** No statutory tolling/restart and no close-out period. Per the AG guide, a custodian should not simply deny a request missing name/address/phone but should tell the requester what is missing and let them supply it; the 15-day period runs from receipt of the written request (the 3-business-day period starts when it reaches the custodian's office). Vague requests are best handled via 14-2-10 (excessively burdensome/broad) and installment production.

> A written request shall provide the name, address and telephone number of the person seeking access to the records and shall identify the records sought with reasonable particularity. No person requesting records shall be required to state the reason for inspecting the records. [statute] | … custodians should respond to records requests that are determined to not be reasonably specific enough, inform that requester that the public body is unable to identify the scope of records sought, and ask for further clarification. … However, if the requester does not provide answers, the public body must still facilitate inspection based on the plain language of the request unless the public body determines that it is unable to conduct a search at all because the request does not define the scope of records with reasonable particularity [NM DOJ guide commentary]

### Already-published records

- **Referral allowed:** not found / unclear
- **Conditions:** No provision found. The NM DOJ guide mentions website posting only for notice-of-rights (14-2-7(E)) and personal-identifier redaction.


### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**burdensome** - Excessively burdensome or broad requests: custodian gets an 'additional reasonable period' by giving written notice within 15 days; the NM DOJ guide suggests producing in installments. No fixed length.

- Deadline effect: Replaces the 15-day inspection deadline with a reasonable time; requester may deem the request denied if not permitted in a reasonable time.
- Citation: NMSA 1978, 14-2-10; 14-2-11(A)

> Unless a written request has been determined to be excessively burdensome or broad, a written request for inspection of public records that has not been permitted within fifteen days of receipt by the office of the custodian may be deemed denied.

**vexatious** - None found in the statute text or the guide (searches for 'vexatious' and 'repeated' returned nothing relevant).


**bot** - None.


**aggregation** - None found.


### Weekends and holidays

The statute says 'fifteen days' and 'three business days'. The NM DOJ guide's sample letters say 'no later than 15 calendar days from the date of receipt'. How a 15th day falling on a weekend/holiday is treated was not found - verify.

### Email / portal requests and forms

- **Email/portal valid:** yes
- **Agency may require its own form:** not verified
- **Citation:** NMSA 1978, 14-2-8(A), (F)
- **Notes:** Only WRITTEN requests trigger the deadlines and penalties ('failure to respond to an oral request shall not subject the custodian to any penalty'). A written request must include name, address and telephone number. The statute does not mention a standard form.

> (A) Any person wishing to inspect public records may submit an oral or written request to the custodian. However, the procedures set forth in this section shall be in response to a written request. … (F) For the purpose of this section, “written request” includes an electronic communication, including email or facsimile, provided that the request complies with the requirements of Subsection C of this section.

### Sources read

- NM DOJ IPRA Compliance Guide, 9th ed. (March 2025), which reproduces the full text of IPRA (statute text read from this guide; nmonesource.com requires JavaScript)
- NM Legislature/Compilation Commission sites (official source of record)


---

## 10. Right to Information Act, 2005 (India) (`in-rti`)
- **Citation:** Right to Information Act, 2005 (Act 22 of 2005)
- **Statute (official):** https://www.indiacode.nic.in/handle/123456789/2065
- **Guidance (official):** https://cdnbbsr.s3waas.gov.in/s33837a451cd0abc5ce4069304c5442c87/uploads/2024/10/202410171943590318.pdf
- **Accessed:** 2026-12-21
- **Verify flag:** **TRUE** - Statute quotes verbatim from the CIC-hosted PDF of the Act. Not verified: day-counting convention and holiday roll-over; whether unclear requests may be returned for clarification without starting the clock; whether published-information referral is accepted under CIC decisions; state-level rules. No Supreme Court / CIC cases were cited because none were verified.

### Response deadline

- **Length:** 30 calendar (Act says 'days'; no working-day language) days
- **Clock starts:** receipt of the request by the CPIO/SPIO (the Act does not say whether the receipt day is excluded)
- **What 'respond' means:** DECIDE: provide the information on payment of the prescribed fee, or reject for reasons in ss.8 and 9; failure to decide = deemed refusal. 48 hours where the information concerns the life or liberty of a person. +5 days if the application was given to an Assistant PIO. Transfer to another authority must happen as soon as practicable and within 5 days.
- **Citation:** RTI Act s.7(1)-(2); s.5(2) proviso; s.6(3) proviso

> 7. (1) Subject to the proviso to sub-section (2) of section 5 or the proviso to sub-section (3) of section 6, the Central Public Information Officer or State Public Information Officer, as the case may be, on receipt of a request under section 6 shall, as expeditiously as possible, and in any case within thirty days of the receipt of the request, either provide the information on payment of such fee as may be prescribed or reject the request for any of the reasons specified in sections 8 and 9: Provided that where the information sought for concerns the life or liberty of a person, the same shall be provided within forty-eight hours of the receipt of the request. (2) If the Central Public Information Officer or State Public Information Officer, as the case may be, fails to give decision on the request for information within the period specified under sub-section (1), the Central Public Information Officer or State Public Information Officer, as the case may be, shall be deemed to have refused the request.

### Acknowledgment

None found in the statute.

### Extensions

- **Length:** 10 calendar
- **Conditions:**
  - ONLY where third-party information is involved: the CPIO must give the third party written notice within 5 days; the third party has 10 days to make a representation; the CPIO then decides 'within forty days after receipt of the request' (s.11(1)-(3))
  - fee intimation: the period between dispatch of the further-fee intimation and payment is EXCLUDED from the 30 days (s.7(3)(a))
  - no general extension for volume or complexity; 45 days for information on allegations of human-rights violations in security/intelligence organisations (s.24 provisos - text seen in the Act PDF but not analysed)
- **Notice required:** yes
- **Notice content:** third party notice within 5 days (s.11(1)); fee intimation with calculation and appeal rights (s.7(3))
- **Citation:** RTI Act s.11(1)-(3); s.7(3)(a)

> (3) Notwithstanding anything contained in section 7, the Central Public Information Officer or State Public Information Officer, as the case may be, shall, within forty days after receipt of the request under section 6, if the third party has been given an opportunity to make representation under sub-section (2), make a decision as to whether or not to disclose the information or record or part thereof and give in writing the notice of his decision to the third party.

### Clarification

- **Effect on the clock:** `none`
- **Citation:** RTI Act s.6(1)-(2); s.7(3)(a) (fee pause only)
- **Notes:** The Act has NO clarification procedure. The only pause is the further-fee intimation under s.7(3)(a). A request that is not 'valid' (DoPT handbook speaks of a 'valid application', e.g. with required fee and applicant's postal address) may be treated as not triggering the clock - practice varies; confirm with DoPT/CIC guidance.

> (3) Where a decision is taken to provide the information on payment of any further fee representing the cost of providing the information, … the period intervening between the despatch of the said intimation and payment of fees shall be excluded for the purpose of calculating the period of thirty days referred to in that sub-section

### Already-published records

- **Referral allowed:** not found / unclear
- **Conditions:** The Act has no express provision allowing an authority to answer by pointing to published information. It requires proactive (suo motu) disclosure so that the public has 'minimum resort' to the Act. Not verified whether CIC decisions allow referral to a website.
- **Citation:** RTI Act s.4(2)

> It shall be a constant endeavour of every public authority to take steps in accordance with the requirements of clause (b) of sub-section (1) to provide as much information suo motu to the public at regular intervals through various means of communications, including internet, so that the public have minimum resort to the use of this Act to obtain information.

### Repeat / commercial / voluminous / vexatious / bot / aggregation rules

**burdensome** - Information is ordinarily provided in the form sought unless that would disproportionately divert the resources of the public authority or be detrimental to the safety/preservation of the record. This limits FORM, not the right to the information.

- Deadline effect: None stated.
- Citation: RTI Act s.7(9)

> An information shall ordinarily be provided in the form in which it is sought unless it would disproportionately divert the resources of the public authority or would be detrimental to the safety or preservation of the record in question.

**vexatious** - No repeat/vexatious/commercial/aggregation provision found in the request-handling sections read (ss.4-7, 11); exemption sections 8-9 not analysed. Do not import UK/US-style rules.


**bot** - None.


**aggregation** - None.


### Weekends and holidays

Calendar days. The Act is silent on weekends/holidays; whether a 30th day on a holiday rolls forward (e.g. under the General Clauses Act, 1897) was not verified. The 48-hour proviso is in hours.

### Email / portal requests and forms

- **Email/portal valid:** yes
- **Agency may require its own form:** no
- **Citation:** RTI Act s.6(1)-(2)
- **Notes:** Written or electronic requests; the fee must accompany the request; oral requests are reduced to writing by the PIO. Fees and any form are set by the Right to Information Rules (central) and state rules - not covered here. India has Central and State PIOs; state rules differ.

> A person, who desires to obtain any information under this Act, shall make a request in writing or through electronic means in English or Hindi or in the official language of the area in which the application is being made, accompanying such fee as may be prescribed, to — (a) the Central Public Information Officer or State Public Information Officer, as the case may be, of the concerned public authority; (b) the Central Assistant Public Information Officer or State Assistant Public Information Officer … An applicant making request for information shall not be required to give any reason for requesting the information or any other personal details except those that may be necessary for contacting him.

### Sources read

- RTI Act 2005 full text from cic.gov.in (Central Information Commission) PDF; indiacode.nic.in link is the official repository but did not render
- DoPT Handbook on RTI for information seekers/CPIOs (Oct 2024 upload)


## Caveats

- **Not legal advice.** Neutral wording and citations only; every rule must remain configurable by the customer/jurisdiction owner. Rules change (see California AB 1821, Illinois P.A. 104-438, Texas HB 4219) - show the "last verified" date and the `accessed` date from `statutes.json`.
- **Text vs interpretation.** Quotes labelled as statute/regulation are verbatim from the official source named. Items labelled "guidance" (Washington WAC 44-14 model rules, UK s.45 Code via ICO, NM DOJ guide, Texas AG Handbook, Florida Sunshine Manual) are advisory interpretations and may be challenged in court.
- **Case law.** Only one court case is relied on: *City of Dallas v. Abbott*, 304 S.W.3d 380 (Tex. 2010). Its holding was verified as stated in the Texas AG's Public Information Act Handbook (2026) and in FindLaw/Justia search summaries; the opinion itself was not read in full. Florida cases (*Promenade D'Iberville v. Sundy*; *Tribune v. Cannella*; *Warden v. Bennett*) are quoted only as cited in the AG's Sunshine Manual. No other case names are used.
- **Day counting.** Illinois: receipt day excluded by the Statute on Statutes; Texas defines business days in Gov't Code 552.0031; UK in s.10(6). Washington, New York, federal, India, NM and California do not define counting/receipt-day or holiday roll-over in the sections read - treat as configurable and verify.
- **Quotation formatting.** Where the source PDF (Texas) or guide (NM DOJ) had extraction artefacts (stray "A" padding, ligature spacing such as "clari fi cation"), the quote has been cleaned of the artefact only. Square-bracket text in a quote is editorial attribution; "..." marks omitted words.
- **Sources that could not be loaded** (so were read via an alternate official copy): uscode.house.gov (read govinfo.gov 2024 edition of the Code instead); nmonesource.com (read the NM AG's IPRA Guide, which reproduces the statute text); indiacode.nic.in (read the CIC-hosted PDF of the Act); ico.org.uk (blocked - read via the cy.ico.org.uk mirror and search snippets); oag.ca.gov Summary of the CPRA (404 - California guidance URL is the AG's open-government landing page, **VERIFY**).
- **Not covered**: Scottish FOI Act, UK Environmental Information Regulations, Texas AG ruling procedure in detail, fees and fee waivers (except where they pause the clock), appeals, exemptions, Illinois Local Records Act, state-law variations in India, federal agency-specific regulations (except 28 CFR 16.3 as an example), municipal ordinances (e.g. City of Chicago procedures).
- **Statutory change watch**: California AB 1821 effective 2027-01-01 (effective date from law-firm alerts; chaptered bill text read on leginfo.legislature.ca.gov: "Chapter 899, approved by Governor September 30, 2026"); NM IPRA task force recommendations (Oct 2026) may become 2027 legislation; Texas legislature next regular session 2027.

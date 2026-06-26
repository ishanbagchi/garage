# Garage — Feature TODO

## Planned (TRD v1–v3)

- [ ] Auth (email/password + Google OAuth)
- [ ] Vehicle CRUD
- [ ] Document vault — upload, Claude OCR extraction, confirm step
- [ ] Renewal reminders — email at 30/15/3 days before expiry
- [ ] Reminder dashboard — upcoming expirations sorted by urgency
- [ ] Maintenance log — date, odometer, type, cost, notes, receipt
- [ ] Expense tracking — fuel fill-ups, tolls, parking, fines
- [ ] Spend dashboard — monthly breakdown by category, per vehicle + aggregated
- [ ] Spend trend charts + cost-per-km (Phase 2)
- [ ] Vehicle lookup API by reg. number — auto-fill make/model/year (Phase 3, paid)
- [ ] Multi-vehicle comparison view (Phase 3)
- [ ] Export service history as PDF (Phase 3)

---

## Additions — High value, low effort

- [ ] **Odometer-based service reminders** — "next oil change at 65,000 km"; add `nextServiceOdometer` to maintenance entries alongside date-based reminders
- [ ] **Vehicle health score** — computed Green/Yellow/Red badge based on: docs expiring soon + days since last service + overdue reminders; show on vehicle dashboard card
- [ ] **Unified timeline view** — single chronological feed across all vehicles combining maintenance, expenses, and document events

---

## Additions — Medium effort, high impact

- [ ] **Fuel efficiency chart** — km/L or km/kWh trend derived from odometer + fuel fill-up logs; data already collected, just needs a derived view
- [ ] **PWA + web push notifications** — more actionable than reminder emails on mobile; Next.js service worker + Web Push API
- [ ] **Shareable service history** — signed, read-only link to a vehicle's maintenance history (useful when selling or taking to a new mechanic)

---

## Additions — Stretch / differentiated

- [ ] **Scratch/dent photo log** — dated photos with notes (e.g., "parking lot ding"); reuses R2 infra
- [ ] **Trip log** — date, start/end odometer, purpose (personal/work); feeds cost-per-km more accurately, useful for reimbursement

---

## Out of scope (v1)

- DigiLocker / Vahan / Parivahan integration (requires registered business entity)
- Challan tracking (scraping or paid APIs)
- Insurance marketplace
- Multi-user / family sharing
- Native mobile app

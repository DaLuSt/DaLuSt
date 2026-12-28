---
title: "A law without an owner"
description: "A law without an owner is just a text file."
publishedAt: 2026-12-05
linkedin: https://www.linkedin.com/feed/update/urn:li:share:7535098232436080642/
project: data-initiatives-atlas
atlas:
  - { id: BF-LOI-037-2026, name: "Law No. 037-2026/ALP of 3 August 2026 on the protection of persons with regard to the processing of personal data" }
  - { id: BF-LOI-ORG-038-2026, name: "Organic Law No. 038-2026/ALP of 3 August 2026 on the name, powers, composition, organisation and functioning of the communication and personal data protection regulator" }
  - { id: BF-ARCOD, name: "Communication and Personal Data Processing Regulatory Authority (ARCOD)" }
  - { id: BF-CIL, name: "Commission of Informatics and Liberties (CIL)" }
  - { id: GN-LOI-2015-037, name: "Law L/2016/037/AN on cybersecurity and personal data protection (Guinea)" }
  - { id: CG-LAW-29-2019, name: "Law No. 29-2019 of 10 October 2019 on personal data protection (Congo)" }
  - { id: SV-ACE, name: "State Cybersecurity Agency (ACE, El Salvador)" }
  - { id: TD-ANSICE, name: "National Agency for Information Security and Electronic Certification (ANSICE, Chad)" }
  - { id: AG-INFORMATION-COMMISSIONER, name: "Information Commissioner (Antigua and Barbuda)" }
status: published
visibility: public
---

A law without an owner is just a text file.

Reading data protection and cyber laws country by country, the same question keeps coming up: who actually enforces this?

In the Data Initiatives Atlas, a law is linked to the body that governs it. For quite a few laws that link cannot be drawn, because the authority is not named, or is not yet set up. A few examples:

- Burkina Faso's two 2026 laws. Law 037-2026 repeals the 2021 data protection law and gives controllers six months to comply. A second, organic law creates a new regulator, ARCOD, which appears to take over from the CIL. But article 72 says the CIL stays in charge until ARCOD is effectively set up. The successor exists on paper, the predecessor still does the work.
- Guinea's 2015 cyber and data law and Congo's law 29-2019: a law, and no authority recorded in it.
- In El Salvador, Chad and Antigua and Barbuda the Atlas has a law and an authority it could not confirm, so the entity is recorded as unknown rather than guessed.

As a data architect I find this oddly familiar. It is the entity with no steward. The dataset with no owner. The schema nobody is accountable for.

So we model "successor" and "unknown" explicitly. A regulator in transition is a different fact from a regulator that is simply there, and "we could not find out" is an honest value, not a blank.

What does your catalogue say when ownership is unknown: a blank, or a status?

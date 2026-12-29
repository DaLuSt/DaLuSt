---
title: "A semantic model that survives four syntaxes"
description: "EN 16931 is the European standard for electronic invoicing, published on 28 June 2017 under Directive 2014/55/EU. The detail I like: it is a semantic data model, not a file format. It says what an invoice can contain. Two syntaxes, UBL…"
publishedAt: 2026-12-29
project: data-initiatives-atlas
atlas:
  - { id: EU-EN-16931, name: "EN 16931 — Electronic invoicing" }
  - { id: DE-XRECHNUNG, name: "XRechnung" }
  - { id: FR-CIUS-FR, name: "CIUS-FR" }
  - { id: IT-FATTURAPA, name: "FatturaPA" }
  - { id: INTL-PEPPOL-BIS-BILLING, name: "Peppol BIS Billing 3.0" }
status: published
visibility: public
---

EN 16931 is the European standard for electronic invoicing, published on 28 June 2017 under Directive 2014/55/EU. The detail I like: it is a semantic data model, not a file format. It says what an invoice can contain. Two syntaxes, UBL and CII, say how to write it down.

Then countries add their own "core invoice usage specification" on top:

- Germany: XRechnung, with a German-specific mandatory routing identifier, the Leitweg-ID. Phased in between November 2018 and November 2020.
- France: CIUS-FR, required for invoices to public bodies through Chorus Pro.
- Peppol: its billing specification is itself a CIUS and is used across the network.
- Italy: FatturaPA predates EN 16931 and is not natively compliant. It is recognised as aligned through a national CIUS and the exchange system translates in both directions.

A clean separation of meaning and syntax, with local variants as constrained subsets. If you have ever struggled with a canonical data model, this is a working example at continental scale.

Where do you draw the line between the semantic model and the file format?

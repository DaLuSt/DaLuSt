---
title: A semantic model that survives four syntaxes
order: 60
project: data-initiatives-atlas
entities: EU-EN-16931, DE-XRECHNUNG, FR-CIUS-FR, IT-FATTURAPA, INTL-PEPPOL-BIS-BILLING
---

EN 16931 is the European standard for electronic invoicing, published on 28 June 2017 under Directive 2014/55/EU. The detail I like: it is a semantic data model, not a file format. It says what an invoice can contain. Two syntaxes, UBL and CII, say how to write it down.

Then countries add their own "core invoice usage specification" on top:
• Germany: XRechnung, with a German-specific mandatory routing identifier, the Leitweg-ID. Phased in between November 2018 and November 2020.
• France: CIUS-FR, required for invoices to public bodies through Chorus Pro.
• Peppol: its billing specification is itself a CIUS and is used across the network.
• Italy: FatturaPA predates EN 16931 and is not natively compliant. It is recognised as aligned through a national CIUS and the exchange system translates in both directions.

A clean separation of meaning and syntax, with local variants as constrained subsets. If you have ever struggled with a canonical data model, this is a working example at continental scale.

Where do you draw the line between the semantic model and the file format?

Explore: https://dalust.me/projects/data-initiatives-atlas/

#einvoicing #EN16931 #semantics #interoperability #metadata

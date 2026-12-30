---
title: Why the start date of a law is harder to find than you’d think
description: One law can have four dates, and sometimes the date is not in the law at all.
categories: [Data governance, Regulation]
publishedAt: 2026-12-28
projects: [data-initiatives-atlas]
status: published
visibility: public
---

When does a law start? It sounds like a question with one short answer.

I maintain the [Data Initiatives Atlas](https://dalust.github.io/Data-Initiatives-Atlas/), an open map of the laws,
standards and organisations that govern data. Every law in it has a field for its start date. Filling that field turned out
to be much harder than it looks.

## One law, four dates

Take the GDPR, the European privacy law.

| What happened | Date |
| --- | --- |
| Signed | 27 April 2016 |
| Published | 4 May 2016 |
| Entered into force | 24 May 2016 |
| Began to apply | 25 May 2018 |

If you remember one of these, it is probably the last. That was the day organisations had to follow the rules. By then the
law itself had been in force for two years.

The Atlas used to give 2018 as the start date, while other laws had the day they were signed. Each date was correct. They
just did not mean the same thing, so you could not compare them. Now the field has one meaning: the day a law enters into
force. Any other date goes in the text.

## Sometimes the date is somewhere else

You would expect to find the date in the law. Sometimes you have to look further.

- **In a separate decree.** The Dutch law on Statistics Netherlands is dated 20 November 2003. It says only that a royal
  decree will set the start, and that the date may differ per article. The decree followed in December: 3 January 2004. The
  Atlas had 1 January.
- **In the civil code.** Argentina published its data protection law on 2 November 2000, without a start date. The civil code
  of the time had a general rule: such a law becomes binding after the eight days that follow its publication. That makes it
  11 November. You will not find that date in the law. You have to work it out.
- **In the constitution.** Monaco published its new data protection law on 13 December 2024. The constitution says that laws
  bind third parties from the day after publication, so the Atlas gives 14 December.

## And a date can still move

The European AI Act has been in force since 1 August 2024, but its rules apply in stages. Those for high-risk AI were due in
August 2026 and August 2027. In July 2026 the EU moved them to 2 December 2027 and 2 August 2028. If you wrote down the date
in 2024 and never looked again, your planning is now wrong.

You can also [follow one law](/follow-one-law/), step by step, from the European plan to the day it applies.

## What I learned

In December 2026 the Atlas checked 47 laws with a doubtful start date against official sources. Twenty of them had to be
corrected.

The other lesson was to leave a field empty. Of the 771 laws and other legal acts marked as active, 191 have no start date,
usually because no source read so far gives one. That looks unfinished. But a guessed date looks exactly like a checked one,
and nobody would think to question it.

This goes beyond laws. Every organisation has date fields that people fill in with different things in mind: the day a
contract was signed, or the day it took effect. So before you fill in a date, ask two questions. The date of what? And who
says so?

## Sources

- GDPR: [Regulation (EU) 2016/679](https://publications.europa.eu/resource/celex/32016R0679), Article 99
- Netherlands: [the law](https://archief.rijksbegroting.nl/algemeen/gerefereerd/8/1/5/stb8156.html), Article 83, and
  [the decree](https://zoek.officielebekendmakingen.nl/stb-2003-551.html) with the start date
- Argentina: [Law 25.326](https://www.argentina.gob.ar/normativa/nacional/ley-25326-64790) and
  [the former civil code](https://servicios.infoleg.gob.ar/infolegInternet/anexos/105000-109999/109481/texactley340_preliminar_tituloI.htm),
  Article 2
- Monaco: [Law 1.565](https://legimonaco.mc/tnc/loi/2024/12-03-1.565/) and
  [the constitution](https://legimonaco.mc/constitution/), Article 69
- AI Act: [Regulation (EU) 2024/1689](https://publications.europa.eu/resource/celex/32024R1689), Article 113, and
  [the 2026 amendment](https://publications.europa.eu/resource/celex/32026R1744)
- Numbers: the [Atlas repository](https://github.com/DaLuSt/Data-Initiatives-Atlas), counted on 27 December 2026

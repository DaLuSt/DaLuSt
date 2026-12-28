---
title: Why missing road safety data stays missing
description: The EU wants to halve serious injuries on its roads by 2030. Nobody can measure whether that is working.
categories: [Road safety, Data governance]
publishedAt: 2026-12-28T23:20:00Z
projects: [vision-zero-monitor]
status: published
visibility: public
---

The EU wants to halve the number of serious injuries on its roads between 2020 and 2030. So how is it going?

I can’t tell you. I looked for a measured total for the whole EU, and there isn’t one.

I maintain [Vision Zero Monitor](https://dalust.github.io/Vision-Zero-Monitor/), which puts European countries side by side on
the way to zero road deaths. For road deaths, it has a figure for every EU country. For serious injuries it shows no figure,
and says why.

## An estimate that follows the deaths

There is a number you will see often. The European Commission writes: “For every fatality, an estimated five people are
seriously injured.” That makes around 100,000 people a year.

It gives you a sense of scale. But it is a ratio applied to road deaths, not a count. If deaths fall by ten percent, the
estimate falls by ten percent too, whatever happens in the hospitals. It cannot tell you whether the goal is getting closer.

## One word, two numbers

How many people were seriously injured on German roads in 2022? The Commission’s 2026 report gives two answers.

| Who counts | What counts as serious | Germany, 2022 |
| --- | --- | --- |
| Police | In principle, at least 24 hours in hospital | 57,727 |
| Medical scale (MAIS3+) | An injury that scores 3 or more on a severity scale | 12,485 |

Neither is wrong. They answer different questions. The EU goal uses the second one, so you cannot fill its gaps with the first.

## Better counting can look like worse roads

Sweden had 590 serious injuries on the medical scale in 2020, and 1,230 in 2022. That looks alarming.

But since June 2021, Swedish hospitals have to report these injuries. The report says the jump is largely due to that law. The
counting got better, and the line on the chart got worse.

## Where the gaps are

In 2017 the EU’s transport ministers said they would work towards reliable and comparable figures by 2018. In the 2026 report,
18 of the 27 EU countries have figures on the medical scale. Only 14 have one for 2020, the year the goal starts from. For most
countries, the figures stop in 2022 or 2023.

## Unknown is not zero

It is tempting to fill a gap with last year’s value, an average or a zero. Zero is the worst of the three, because it looks
like a fact.

In Liechtenstein, three people died on the road in 2024. Eurostat records all three as “unknown” by type of road user. Write
down zero pedestrians, and you claim that no pedestrian died. Nobody can tell that from the data.

So the monitor leaves the field empty. The line in the chart breaks, and the table says “Not available”.

## What I learned

An empty field is not a hole in the table. It is information: it shows where the work still has to be done. These gaps will
close when countries count the same thing in the same way, not when someone fills them in.

So when a value is missing, ask which kind of missing it is. Was it zero, was it unknown, or did nobody count? Those are three
different answers, and only one of them is a number.

## Sources

- European Commission: [EU road deaths drop by 3% in 2025](https://transport.ec.europa.eu/news-events/news/eu-road-deaths-drop-3-2025-2026-03-24_en),
  24 March 2026
- European Commission: [Annual statistical report on road safety in the EU 2026](https://road-safety.transport.ec.europa.eu/statistics-and-analysis/data-and-analysis/annual-statistical-report_en),
  Tables 3 and 4
- [Valletta Declaration on road safety](https://road-safety.transport.ec.europa.eu/system/files/2021-09/valletta_declaration_on_improving_road_safety.pdf),
  29 March 2017, point 8
- Eurostat: [persons killed in road accidents](https://ec.europa.eu/eurostat/databrowser/view/tran_sf_roadus/default/table),
  read on 28 December 2026
- Vision Zero Monitor: [why serious injuries are not shown](https://github.com/DaLuSt/Vision-Zero-Monitor/blob/main/docs/DATA_SOURCES.md),
  section 8

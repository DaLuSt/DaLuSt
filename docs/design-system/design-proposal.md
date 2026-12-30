# Design proposal

Phase 2. Approved by Daan on 2026-12-27 and implemented on the homepage.

## Idea

The tagline is the design. Four tangled lines cross the opening screen and settle into four ordered ones, each ending at a
real project. The same colours return as the rules above those projects. This is the only large visual gesture; everything
else is typography and space.

Each **featured** project gets a line; other projects do not. The drawing is generated from the content and holds at most
five lines, because more no longer read as order. A sixth featured project appears in the list only.

A node graph would be the obvious picture, but the Architecture Knowledge Graph site already opens with one.

## Layout

- Left-aligned, on twelve columns, with deliberate asymmetry. Text lines stay under about 70 characters.
- Projects are rows with a question first, not a grid of cards. The homepage shows them without pictures, the Projects page with a real screenshot each.
- The homepage shows expertise as the chain from strategy to value. The page Experience and skills has the full list, without
  ratings. A skill with proof opens to one sentence and links; the others are plain text, without a label.
- One dark band per page at most, for the question that drives the work.

## Typography

| Role | Typeface |
|---|---|
| Headings, interface and text | Manrope, variable |
| Lead text, questions, quotations | Newsreader, variable |

Inter is left out: next to Manrope it adds a download but no contrast.

## Colour

The palette in the brief works, but two colours are too light for text on the off-white background. Each gets a darker
variant for text; the original remains for lines and surfaces.

| Token | Light | Contrast on `#F5F3EE` | Dark | Contrast on `#101B2D` |
|---|---|---|---|---|
| `bg` | `#F5F3EE` | | `#101B2D` | |
| `surface` | `#EAE6DD` | | `#202A36` | |
| `text` | `#101B2D` | 15.6 | `#F5F3EE` | 15.6 |
| `text-soft` | `#566273` | 5.6 | `#A9B3C1` | 8.1 |
| `accent` | `#34588F` | 6.4 | `#8FB0E3` | 7.8 |
| `warm` | `#8A5A1C` | 5.3 | `#C98A3B` | 5.9 |
| `line-blue` | `#668CCB` | 3.1, not for text | `#668CCB` | 5.1 |
| `line-slate` | `#8995A5` | 2.7, decoration only | `#8995A5` | 5.7 |

WCAG AA asks for 4.5 for normal text. `warm` is an addition to the brief: one warm accent keeps the blues from turning cold.

## Motion

The lines draw themselves once, in about two seconds. Hover and focus give direct feedback. With reduced motion the lines
are simply there. No scroll effects.

Visitors can pull the lines straight, by dragging them or with the slider below. The handle of that slider is a bulldozer,
on Daan's request. Straight lines show the question that each project answers. Nothing moves unless the visitor does it, and
without JavaScript the drawing is a picture.

## Navigation

Projects, Expertise, Insights, Experience, About, with Contact added; the wordmark leads to Home. Insights
appears once there is a first article. An empty publication section weakens the rest.

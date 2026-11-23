# Editing the CV

`cv.tex` is the editable, standalone LaTeX source for the academic CV, updated in
November 2026. It contains research interests, education, publications,
honors and recognition, and teaching. The original resume supplied the degree
dates and teaching history.
Research Experience and Technical Skills were removed at the author's request.
The author confirmed that Rebecca Faust now advises the PhD alongside Chris North.
Both are listed under "Advisors" at the author's request.
The author confirmed serving as a TA for Chris North's CS 5764: Information
Visualization. Dates are omitted from all TA entries at the author's request.
The author confirmed presenting SVS and CanvasObs at IEEE VIS 2026 and requested
the IEEE VIS 2026 Doctoral Colloquium entry under Honors & Recognition.
In the HTML CV, slide links stay with their publication entries and use the concise
label "Slides (VIS 2026)" at the author's request. The PDF is intended for reading
without clicking links; it omits PDF and slide links and their icons.

## Content sources

- The [Sanghani Center Student Spotlight](https://sanghani.cs.vt.edu/news/2026/sanghani-center-student-spotlight--jiahao-xu.html),
  published November 11, 2026, supports the Student Spotlight entry under
  Honors & Recognition. The HTML entry links to the article; the PDF uses plain text.
- The website and `../../DC_2026VIS/main.tex` in the neighboring project establish
  the current PhD focus: human-AI co-reasoning in shared 2D workspaces.
- [CanvasObs on arXiv](https://arxiv.org/abs/2610.27176) supplies the title,
  author order, and VISxGenAI 2026 workshop venue, co-located with IEEE VIS.
- [SVS on arXiv](https://arxiv.org/abs/2607.28853) and its camera-ready source in
  the neighboring `SVS_2026VIS` project support the full-paper citation.
- [CriterionSI on arXiv](https://arxiv.org/abs/2606.28517) and the
  [IEEE VIS 2026 program](https://aproxy.ieeevis.org/year/2026/program/papers/)
  confirm the short paper. The CV lists the conference and paper type without
  a separate acceptance label, at the author's request.
- The [belief-elicitation article record](https://pubmed.ncbi.nlm.nih.gov/41150245/)
  supplies the journal volume, issue, pages, and February 2026 publication date.
  Some indexing records spell Jiahao's name "Jiaohao"; the CV retains the spelling
  used by the author and the existing website.
- [Overcoming Prior Barriers on arXiv](https://arxiv.org/abs/2610.12345) supplies
  the additional October 2026 preprint and author order. Its PDF identifies
  Jiahao Xu's affiliation as Virginia Tech, alongside Chris North and the
  collaborators named in the local Amazon proposal. It is not listed as accepted.

The original resume listed Virginia Tech research in September 2022-May 2023;
that historical appointment needs clarification if research experience is
restored. No candidacy milestone, graduation
date, new teaching appointment, service, award, grant award, or completed talk
has been inferred from a draft, proposal, presentation deck, or folder name.
The presentation notes above are based on the author's confirmation.

## Layout and publication style

The CV uses Palatino, a left-aligned header, consistent institution/date columns,
and light section rules. Locations sit beside university names, separate from
advisor details. Publication entries put title, authors, and venue on
separate lines. Full author lists and their original order are retained; only
Jiahao's name is bold within each citation. Publications are grouped as Conference,
Journal, Workshop, and Preprint, in that order. Labels use C, J, W, and P with a
separate number sequence for each category, highest number first, following
[Adam Coscia's CV](https://adamcoscia.com/cv/). The current labels are C2 (SVS),
C1 (Drag, Infer, Reproject), J1 (belief elicitation), W1 (CanvasObs), and P1
(Overcoming Prior Barriers). Keep labels consistent across the homepage, HTML CV,
and LaTeX source; assign each new paper the next number in its category. At the author's
request, SVS appears once under Conference as an IEEE VIS 2026 full paper,
with a note that it will appear in IEEE TVCG. This reflects the
[IEEE VIS publication policy](https://lisa.ieeevis.org/year/2026/info/call-participation/call-for-participation/),
under which full papers are published in a TVCG special issue. No journal volume,
publication year, or page numbers have been inferred. Paper titles are plain text.
In the HTML CV, separate PDF links open arXiv PDFs or IEEE's PDF viewer for the
belief-elicitation article; the latter may require institutional access. Each
paper has a dedicated links row below its venue, with PDF and slide links together
where slides are available. The downloadable PDF ends each citation with its
venue and retains contact details and advisor names as plain text, without
embedded hyperlinks. Bibliographic dates use years consistently.

The original citation style was informed by the public CVs of
[Minsuk Chang](https://www.minsukchang.info/documents/cv.pdf),
[Yiren Liu](https://yiren-liu.github.io/cv.pdf), and
[Zeyu Xiong](https://www.zeyuxiong.com/uploads/resume.pdf), reviewed in October
2026. Their formats vary; these references informed the citation conventions,
not the CV's factual content. The current title-first order and HTML-only PDF and
slide links follow the author's preferences.

## Local tools

The terminal build uses `pdflatex`, `latexmk`, and `make`. TeX Live 2026 and
`latexmk` are already installed on this Mac. The document uses standard LaTeX
packages, with no external fonts, images, bibliography files, or shell escape.

Open `cv.tex` in Codex to edit it alongside the built-in PDF preview. That preview
does not replace the website's downloadable PDF. Use the commands below to build
and export with the installed TeX tools.

## Build and preview

Run these commands from the repository root:

```sh
make -C docs
open docs/build/cv.pdf
```

To rebuild automatically whenever you save the source:

```sh
make -C docs watch
```

Press `Ctrl+C` to stop watching. Build output and intermediate files stay in
`docs/build/`, which Git ignores. To remove those generated files:

```sh
make -C docs clean
```

## Update the website's CV

After reviewing the generated PDF:

```sh
make -C docs publish
```

This rebuilds the CV and copies it to `docs/Resume_Jiahao.pdf`, preserving the
website's existing download link. The command updates the local file only; it
does not commit, push, or deploy anything. Commit the source and published PDF
together when the content is ready.

The readable HTML CV lives in `../cv/index.html` and is served at `/cv/`.
The homepage's CV icon opens this page; its PDF download
keeps the original `/docs/Resume_Jiahao.pdf` address. Update the HTML and LaTeX
versions together when changing content. They deliberately share no build
dependency, so the personal website remains a static HTML/CSS site.

The PDF uses two teaching columns to retain its one-page layout. The HTML
version uses the website's existing fonts and colors and stacks dates and
roles on narrow screens.

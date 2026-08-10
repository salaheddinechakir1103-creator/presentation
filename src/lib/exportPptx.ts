import pptxgen from "pptxgenjs";
import { PresentationDeck, PresentationTheme, Slide } from "../types";

export async function exportToPowerPoint(deck: PresentationDeck, theme: PresentationTheme) {
  const pptx = new pptxgen();

  pptx.layout = 'LAYOUT_16x9';
  pptx.title = deck.title;
  pptx.subject = deck.subtitle;
  pptx.author = 'SlideStudio AI';

  // Helper colors based on theme
  const isDark = theme.mode === 'dark';
  const bgColor = isDark ? (theme.colors.bg.replace('#', '') || '090d16') : 'FAFAFA';
  const cardBgColor = isDark ? (theme.colors.card.replace('#', '') || '131c2e') : 'FFFFFF';
  const textColor = isDark ? 'FFFFFF' : '1C1917';
  const textMuted = isDark ? '94A3B8' : '64748B';
  const accentColor = theme.colors.accent.replace('#', '') || '06B6D4';

  deck.slides.forEach((slide: Slide, index: number) => {
    const pptxSlide = pptx.addSlide();
    pptxSlide.background = { color: bgColor };

    // Slide category badge if present
    if (slide.category) {
      pptxSlide.addText(slide.category.toUpperCase(), {
        x: 0.8,
        y: 0.5,
        w: 4.0,
        h: 0.3,
        fontSize: 10,
        bold: true,
        color: accentColor,
        fontFace: 'Arial'
      });
    }

    // Title
    const titleY = slide.category ? 0.8 : 0.6;
    pptxSlide.addText(slide.title, {
      x: 0.8,
      y: titleY,
      w: 8.4,
      h: 0.8,
      fontSize: slide.layout === 'title-hero' ? 28 : 22,
      bold: true,
      color: textColor,
      fontFace: 'Arial'
    });

    // Subtitle
    if (slide.subtitle) {
      pptxSlide.addText(slide.subtitle, {
        x: 0.8,
        y: titleY + 0.8,
        w: 8.4,
        h: 0.5,
        fontSize: 13,
        color: textMuted,
        fontFace: 'Arial'
      });
    }

    // Content rendering based on layout
    const contentY = titleY + (slide.subtitle ? 1.4 : 0.9);

    if (slide.layout === '3-column-cards' && slide.cards && slide.cards.length > 0) {
      const cardWidth = 2.6;
      const cardGap = 0.3;
      const startX = 0.8;

      slide.cards.slice(0, 3).forEach((card, cIdx) => {
        const xPos = startX + cIdx * (cardWidth + cardGap);
        // Card background rectangle
        pptxSlide.addShape(pptx.ShapeType.rect, {
          x: xPos,
          y: contentY,
          w: cardWidth,
          h: 3.2,
          fill: { color: cardBgColor },
          line: { color: isDark ? '334155' : 'E2E8F0', width: 1 }
        });

        if (card.badge) {
          pptxSlide.addText(card.badge, {
            x: xPos + 0.2,
            y: contentY + 0.2,
            w: cardWidth - 0.4,
            h: 0.3,
            fontSize: 9,
            bold: true,
            color: accentColor
          });
        }

        pptxSlide.addText(card.title, {
          x: xPos + 0.2,
          y: contentY + (card.badge ? 0.5 : 0.3),
          w: cardWidth - 0.4,
          h: 0.5,
          fontSize: 14,
          bold: true,
          color: textColor
        });

        pptxSlide.addText(card.description, {
          x: xPos + 0.2,
          y: contentY + 1.0,
          w: cardWidth - 0.4,
          h: 1.8,
          fontSize: 11,
          color: textMuted
        });
      });
    } else if (slide.layout === 'stat-callouts' && slide.stats && slide.stats.length > 0) {
      const statWidth = 2.6;
      const statGap = 0.3;
      const startX = 0.8;

      slide.stats.slice(0, 3).forEach((stat, sIdx) => {
        const xPos = startX + sIdx * (statWidth + statGap);
        pptxSlide.addShape(pptx.ShapeType.rect, {
          x: xPos,
          y: contentY,
          w: statWidth,
          h: 2.8,
          fill: { color: cardBgColor },
          line: { color: isDark ? '334155' : 'E2E8F0', width: 1 }
        });

        pptxSlide.addText(stat.value, {
          x: xPos + 0.2,
          y: contentY + 0.4,
          w: statWidth - 0.4,
          h: 0.8,
          fontSize: 32,
          bold: true,
          color: accentColor
        });

        pptxSlide.addText(stat.label, {
          x: xPos + 0.2,
          y: contentY + 1.3,
          w: statWidth - 0.4,
          h: 1.0,
          fontSize: 12,
          color: textColor
        });
      });
    } else if (slide.bulletPoints && slide.bulletPoints.length > 0) {
      const formattedBullets = slide.bulletPoints.map(point => ({
        text: point,
        options: { fontSize: 13, color: textColor, bullet: true, spaceAfter: 10 }
      }));

      pptxSlide.addText(formattedBullets, {
        x: 0.8,
        y: contentY,
        w: 8.4,
        h: 3.2,
        fontFace: 'Arial'
      });
    }

    // Add Speaker Notes if present
    if (slide.speakerNotes) {
      pptxSlide.addNotes(slide.speakerNotes);
    }
  });

  // Save the presentation
  const fileName = `${deck.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_presentation.pptx`;
  await pptx.writeFile({ fileName });
}

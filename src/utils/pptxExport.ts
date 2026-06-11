/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import pptxgen from 'pptxgenjs';
import { Presentation, Slide } from '../types';

export function exportToPPTX(presentation: Presentation, slides: Slide[], themeColorConfig: { bgColor: string; textColor: string; accentColor: string; fontFamily: string }) {
  const pptx = new pptxgen();
  
  // Set Presentation metadata
  pptx.title = presentation.title;
  pptx.subject = presentation.topic;
  pptx.author = 'SlideGenius AI';
  pptx.company = 'SlideGenius AI';

  // Map theme colors to Hex Codes that PPTXGenJS understands (removing # if present)
  const sanitizeColor = (hex: string) => {
    if (!hex) return '000000';
    return hex.startsWith('#') ? hex.replace('#', '') : hex;
  };

  const bgHex = sanitizeColor(themeColorConfig.bgColor);
  const textHex = sanitizeColor(themeColorConfig.textColor);
  const accentHex = sanitizeColor(themeColorConfig.accentColor);

  slides.forEach((slide, index) => {
    const pptxSlide = pptx.addSlide();
    
    // Set slide background color
    pptxSlide.background = { fill: bgHex };

    // Apply layout logic
    switch (slide.layout) {
      case 'title':
        // Big Centered Layout
        pptxSlide.addText(slide.title, {
          x: 0.5,
          y: 2.0,
          w: '90%',
          h: 1.5,
          fontFace: themeColorConfig.fontFamily || 'Arial',
          fontSize: 38,
          bold: true,
          color: textHex,
          align: 'center'
        });

        pptxSlide.addText(slide.content, {
          x: 1.0,
          y: 3.8,
          w: '80%',
          h: 1.5,
          fontFace: 'Arial',
          fontSize: 16,
          color: textHex,
          align: 'center'
        });

        // Small decorative line
        pptxSlide.addShape(pptx.ShapeType.rect, {
          x: 4.5,
          y: 3.5,
          w: 1.0,
          h: 0.05,
          fill: { color: accentHex }
        });
        break;

      case 'problem_solution':
        // Two columns but highlighting a challenge
        pptxSlide.addText(slide.title, {
          x: 0.5,
          y: 0.5,
          w: '90%',
          fontFace: themeColorConfig.fontFamily || 'Arial',
          fontSize: 26,
          bold: true,
          color: accentHex
        });

        // Content
        pptxSlide.addText(slide.content, {
          x: 0.5,
          y: 1.2,
          w: '50%',
          h: 4.0,
          fontFace: 'Arial',
          fontSize: 14,
          color: textHex
        });

        // Bullet points in accent sidebar
        slide.keyPoints.forEach((point, pIdx) => {
          pptxSlide.addText(`• ${point}`, {
            x: 5.6,
            y: 1.5 + pIdx * 0.9,
            w: '40%',
            fontFace: 'Arial',
            fontSize: 13,
            bold: true,
            color: accentHex
          });
        });
        break;

      case 'metrics':
        // Stat callout numbers
        pptxSlide.addText(slide.title, {
          x: 0.5,
          y: 0.5,
          w: '90%',
          fontFace: themeColorConfig.fontFamily || 'Arial',
          fontSize: 26,
          bold: true,
          color: textHex
        });

        pptxSlide.addText(slide.content, {
          x: 0.5,
          y: 1.1,
          w: '90%',
          h: 0.8,
          fontFace: 'Arial',
          fontSize: 14,
          color: textHex
        });

        // Stat Blocks
        slide.keyPoints.forEach((point, pIdx) => {
          const colX = 0.5 + pIdx * 3.0;
          if (colX < 9.5) {
            // Stat number vs label splitter
            const parts = point.split(':');
            const bigVal = parts[0] || '10x';
            const label = parts[1] || 'Improvement';

            pptxSlide.addText(bigVal.trim(), {
              x: colX,
              y: 2.3,
              w: 2.8,
              fontFace: themeColorConfig.fontFamily || 'Arial',
              fontSize: 32,
              bold: true,
              color: accentHex,
              align: 'left'
            });

            // Subtext label
            pptxSlide.addText(label.trim(), {
              x: colX,
              y: 3.0,
              w: 2.8,
              fontFace: 'Arial',
              fontSize: 12,
              color: textHex,
              align: 'left'
            });
          }
        });
        break;

      case 'twocol':
        // Simple Left/Right split panel
        pptxSlide.addText(slide.title, {
          x: 0.5,
          y: 0.5,
          w: '90%',
          fontFace: themeColorConfig.fontFamily || 'Arial',
          fontSize: 26,
          bold: true,
          color: textHex
        });

        // Left Col (Main message)
        pptxSlide.addText(slide.content, {
          x: 0.5,
          y: 1.4,
          w: 4.2,
          h: 3.5,
          fontFace: 'Arial',
          fontSize: 14,
          color: textHex
        });

        // Right Col (Key Highlights lists)
        slide.keyPoints.forEach((point, pIdx) => {
          pptxSlide.addText(`✔  ${point}`, {
            x: 5.2,
            y: 1.4 + pIdx * 1.0,
            w: 4.2,
            fontFace: 'Arial',
            fontSize: 13,
            color: textHex
          });
        });
        break;

      case 'roadmap':
      case 'grid':
      case 'team':
        // Grid pattern
        pptxSlide.addText(slide.title, {
          x: 0.5,
          y: 0.5,
          w: '90%',
          fontFace: themeColorConfig.fontFamily || 'Arial',
          fontSize: 26,
          bold: true,
          color: textHex
        });

        pptxSlide.addText(slide.content, {
          x: 0.5,
          y: 1.1,
          w: '90%',
          h: 0.8,
          fontFace: 'Arial',
          fontSize: 14,
          color: textHex
        });

        // Render card grids
        slide.keyPoints.forEach((point, pIdx) => {
          const cardX = 0.5 + pIdx * 3.0;
          if (cardX < 9.5) {
            // background container block
            pptxSlide.addShape(pptx.ShapeType.roundRect, {
              x: cardX,
              y: 2.1,
              w: 2.8,
              h: 2.6,
              fill: { color: bgHex === 'ffffff' ? 'f1f5f9' : '1e293b' }
            });

            pptxSlide.addText(point, {
              x: cardX + 0.1,
              y: 2.3,
              w: 2.6,
              h: 2.2,
              fontFace: 'Arial',
              fontSize: 12,
              color: textHex,
              align: 'center'
            });
          }
        });
        break;

      default:
        // Default standard slide
        pptxSlide.addText(slide.title, {
          x: 0.5,
          y: 0.5,
          w: '90%',
          fontFace: themeColorConfig.fontFamily || 'Arial',
          fontSize: 26,
          bold: true,
          color: textHex
        });

        pptxSlide.addText(slide.content, {
          x: 0.5,
          y: 1.3,
          w: '90%',
          h: 1.2,
          fontFace: 'Arial',
          fontSize: 14,
          color: textHex
        });

        // Bullet list points
        const bulletLines = slide.keyPoints.map(v => `• ${v}`).join('\n\n');
        pptxSlide.addText(bulletLines, {
          x: 0.5,
          y: 2.7,
          w: '90%',
          h: 2.4,
          fontFace: 'Arial',
          fontSize: 13,
          color: textHex
        });
        break;
    }

    // Embed speaker notes
    if (slide.speakerNotes) {
      pptxSlide.slideNumber = { x: '90%', y: '95%', fontFace: 'Arial', fontSize: 10, color: textHex };
      pptxSlide.addNotes(slide.speakerNotes);
    }
  });

  // Trigger browser download dialog
  pptx.writeFile({ fileName: `${presentation.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pptx` });
}

import PDFDocument from 'pdfkit'
import type { NormalizedAuditResult } from '@/lib/cqi/types'

export function generatePdfBuffer(result: NormalizedAuditResult): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
      })

      const chunks: Buffer[] = []
      doc.on('data', (chunk) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))

      // --- PAGE 1: COVER & EXECUTIVE SUMMARY ---
      doc
        .font('Helvetica-Bold')
        .fontSize(24)
        .text('CUSTOMER QUALITY INDEX (CQI)', 50, 60)
      
      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#666666')
        .text('GROWTH & TELEMETRY CAPITAL DIAGNOSTIC REPORT', 50, 90)

      doc
        .moveTo(50, 110)
        .lineTo(545, 110)
        .strokeColor('#cccccc')
        .stroke()

      // Domain Info
      doc
        .fillColor('#000000')
        .font('Helvetica-Bold')
        .fontSize(14)
        .text('Audit Target:', 50, 140)
      
      doc
        .font('Helvetica')
        .fontSize(20)
        .text(result.store.domain, 50, 160)

      if (result.store.brandName) {
        doc
          .font('Helvetica-Oblique')
          .fontSize(12)
          .fillColor('#444444')
          .text(`Brand Identifier: ${result.store.brandName}`, 50, 185)
      }

      // Large Metric Blocks
      doc
        .moveTo(50, 220)
        .lineTo(545, 220)
        .strokeColor('#e5e5e5')
        .stroke()

      // CQI Score block
      doc
        .fillColor('#000000')
        .font('Helvetica-Bold')
        .fontSize(11)
        .text('CQI PERFORMANCE GRADE', 50, 240)
      doc
        .fontSize(28)
        .text(`${result.cqi.grade}/100`, 50, 260)
      doc
        .fontSize(10)
        .font('Helvetica')
        .text(`Status: ${result.cqi.label}`, 50, 295)

      // Equity Loss block
      doc
        .fillColor('#000000')
        .font('Helvetica-Bold')
        .fontSize(11)
        .text('CAPITAL MARKDOWN EXPOSURE', 300, 240)
      
      const formattedMarkdown = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(result.valuation.equityLoss)

      doc
        .fillColor('#cc0000')
        .fontSize(28)
        .text(formattedMarkdown, 300, 260)

      doc
        .fillColor('#000000')
        .fontSize(10)
        .font('Helvetica')
        .text(`Discount markdown rate: ${result.valuation.riskDiscountPercent.toFixed(1)}%`, 300, 295)

      doc
        .moveTo(50, 325)
        .lineTo(545, 325)
        .strokeColor('#e5e5e5')
        .stroke()

      // Table of stats
      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('Key Asset Parameters', 50, 350)

      let yPos = 380
      const addStatRow = (label: string, val: string) => {
        doc.font('Helvetica').fontSize(10).fillColor('#444444').text(label, 50, yPos)
        doc.font('Helvetica-Bold').fontSize(10).fillColor('#000000').text(val, 320, yPos)
        yPos += 20
      }

      const formatCompact = (val: number) => {
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          notation: 'compact',
          compactDisplay: 'short',
          maximumFractionDigits: 1,
        }).format(val)
      }

      addStatRow('Annual Revenue (Estimated Floor)', formatCompact(result.valuation.annualRevenue))
      addStatRow('Ideal Capitalization Value (Base)', formatCompact(result.valuation.idealValueBase))
      addStatRow('Post-Markdown Capitalization Value', formatCompact(result.valuation.idealValueBase - result.valuation.equityLoss))
      addStatRow('Ad Spend Waste Ratio', result.modules.stockout ? `${Math.round(result.modules.stockout.variantDeficitShare * 100)}%` : '0%')

      doc
        .fontSize(8)
        .fillColor('#888888')
        .font('Helvetica-Oblique')
        .text(`Secure run hash: ${result.runId} | Timestamp: ${new Date(result.createdAt).toISOString()}`, 50, 750)

      // --- PAGE 2: DIAGNOSTIC MODULES ---
      doc.addPage()

      doc
        .fillColor('#000000')
        .font('Helvetica-Bold')
        .fontSize(16)
        .text('Detailed Telemetry Audits', 50, 50)

      doc
        .moveTo(50, 75)
        .lineTo(545, 75)
        .strokeColor('#cccccc')
        .stroke()

      yPos = 95
      const addModuleSection = (title: string, bulletPoints: string[]) => {
        doc.font('Helvetica-Bold').fontSize(11).fillColor('#000000').text(title, 50, yPos)
        yPos += 15
        bulletPoints.forEach((bp) => {
          doc.font('Helvetica').fontSize(9).fillColor('#333333').text(`* ${bp}`, 65, yPos, { width: 460 })
          yPos += 25
        })
        yPos += 15
      }

      if (result.modules.adSignal) {
        addModuleSection('Module 1: Ad Signal Contamination Matrix', [
          `Telemetry distortion computed at ${result.modules.adSignal.signalDistortionPercent.toFixed(1)}%.`,
          `Promo code dependency impact estimated at ${result.modules.adSignal.couponDependencyImpact.toFixed(1)}%.`,
          `Real contribution margin unit profit: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.modules.adSignal.realUnitProfit)} vs. Pixel basket payload value: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.modules.adSignal.passedPixelValue)}`,
        ])
      }

      if (result.modules.stockout) {
        addModuleSection('Module 2: Best-Seller Stockout Conflict Ledger', [
          `Variant out-of-stock ratio measured at ${Math.round(result.modules.stockout.variantDeficitShare * 100)}%.`,
          `Estimated monthly ad spend waste: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(result.modules.stockout.estimatedMonthlyWaste)}/month.`,
          `Conflicts flagged: ${result.modules.stockout.conflictUrls.length} active landing page links contain severe variant OOS gaps (&gt;40%).`,
        ])
      }

      if (result.modules.techStack) {
        addModuleSection('Module 3: Tech Stack Redundancy Paradox', [
          `Annual SaaS tooling cost estimated overhead: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(result.modules.techStack.estimatedAnnualSaasSpend)}/year.`,
          `Tools paradox: ${result.modules.techStack.leaksExistDespiteTools ? 'YES (Telemetry stack is active but underutilized due to margins/OOS gaps)' : 'NO'}.`,
          `Identified premium SaaS components: ${result.modules.techStack.detectedPremiumTools.join(', ') || 'None'}`,
        ])
      }

      // --- PAGE 3: AI legibility & RESOLUTION ACTIONS ---
      doc.addPage()

      doc
        .fillColor('#000000')
        .font('Helvetica-Bold')
        .fontSize(16)
        .text('AI Legibility & Priority Action List', 50, 50)

      doc
        .moveTo(50, 75)
        .lineTo(545, 75)
        .strokeColor('#cccccc')
        .stroke()

      if (result.modules.aiVisibility) {
        doc
          .font('Helvetica-Bold')
          .fontSize(11)
          .text('Module 4: Conversational Engine Invisibility Index', 50, 95)
        
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#333333')
          .text(`* Overall Visibility Index: ${result.modules.aiVisibility.indexScore}/100`, 65, 115)
          .text(`* Core schema definitions validity: ${result.modules.aiVisibility.schemaValid ? 'VALID' : 'INVALID (Product/Org schema issues)'}`, 65, 135)
          .text(`* Crawlable reviews detected: ${result.modules.aiVisibility.crawlableReviews ? 'YES' : 'NO'}`, 65, 155)
      }

      doc
        .moveTo(50, 185)
        .lineTo(545, 185)
        .strokeColor('#e5e5e5')
        .stroke()

      // Resolution items
      doc
        .fillColor('#000000')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('Prioritized Resolution Actions', 50, 205)

      yPos = 230
      const addPriorityItem = (num: number, title: string, desc: string) => {
        doc.font('Helvetica-Bold').fontSize(10).fillColor('#000000').text(`Priority ${num} — ${title}`, 50, yPos)
        yPos += 15
        doc.font('Helvetica').fontSize(9).fillColor('#444444').text(desc, 50, yPos, { width: 495 })
        yPos += 40
      }

      addPriorityItem(
        1,
        'Align Pixel Optimizations',
        'Reconfigure Meta/TikTok conversion API triggers to feed ad delivery engines with contribution margin values rather than raw revenue totals, resolving ad signal contamination.'
      );

      addPriorityItem(
        2,
        'Address Inventory Out-of-Stock Waste',
        'Setup automated routines to pause or redirect Google/Meta shopping groups when best-selling products fall below 40% variant availability.'
      );

      addPriorityItem(
        3,
        'Inject Structured JSON-LD Markup',
        'Resolve the Conversational Search Invisibility Index gap by adding structured Product, Review, and Organization schema definitions to storefront nodes.'
      );

      doc.end()
    } catch (err) {
      reject(err)
    }
  })
}

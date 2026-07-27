const PDFDocument = require('pdfkit');

class PdfService {
  feedPlanPdf(plan, res) {
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=feed-plan-${plan.id}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text('Livestock Feed Optimizer - Feed Plan', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Plan ID: ${plan.id}`);
    doc.text(`Breed: ${plan.breed_name}`);
    doc.text(`Body Weight: ${plan.body_weight_kg} kg`);
    doc.text(`Lactation Stage: ${plan.lactation_stage}`);
    doc.text(`Expected Milk Yield: ${plan.expected_milk_yield_l.toFixed(2)} L/day`);
    doc.text(`Optimizer: ${plan.optimizer_type}`);
    doc.text(`Plan Duration: ${plan.plan_duration_days} days`);
    if (plan.total_cost) doc.text(`Total Daily Cost: Rs. ${plan.total_cost}`);
    doc.moveDown();

    doc.fontSize(14).text('Daily Nutritional Requirements');
    doc.fontSize(11);
    doc.text(`Protein: ${plan.daily_protein_g.toFixed(1)} g/day`);
    doc.text(`Energy: ${plan.daily_energy_mj.toFixed(1)} MJ/day`);
    doc.text(`Calcium: ${plan.daily_calcium_g.toFixed(1)} g/day`);
    doc.text(`Phosphorus: ${plan.daily_phosphorus_g.toFixed(1)} g/day`);
    doc.moveDown();

    doc.fontSize(14).text('Ingredients');
    doc.fontSize(11);
    (plan.items || []).forEach((item) => {
      const cost = item.cost_per_day ? ` - Rs.${item.cost_per_day}/day` : '';
      doc.text(`${item.ingredient_name}: ${item.kg_per_day.toFixed(2)} kg/day (${item.source})${cost}`);
    });

    doc.end();
  }

  cropPlanPdf(plan, res) {
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=crop-plan-${plan.id}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text('Livestock Feed Optimizer - Crop Plan', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Plan ID: ${plan.id}`);
    doc.text(`Season: ${plan.season}`);
    doc.text(`Region: ${plan.state}${plan.district ? ' / ' + plan.district : ''}`);
    doc.moveDown();

    doc.fontSize(14).text('Recommended Crops');
    doc.fontSize(11);
    (plan.items || []).forEach((item) => {
      doc.text(`${item.crop_name}${item.area_ha ? ` - ${item.area_ha} ha` : ''}`);
    });

    doc.end();
  }
}

module.exports = new PdfService();

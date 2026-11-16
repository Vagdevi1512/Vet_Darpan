require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const sequelize = require('../config/database');

async function cleanTranslations() {
  await sequelize.authenticate();
  console.log('Connected to MySQL.');

  const fixes = [
    { key: 'verifiedFarmer', en: 'Verified Farmer', te: 'ధృవీకరించబడిన రైతు' },
    { key: 'vetPortalDesc', en: 'Manage veterinary nutrition matrices, feed ingredient profiles, and regional market prices.', te: 'పోషణ సూచికలు, దాణా పదార్థాల పోషక విలువలు మరియు ప్రాంతీయ మార్కెట్ ధరలను నిర్వహించండి.' },
    { key: 'yieldDisclaimer', en: 'This estimate is a reference check and does not alter the supplied nutrient requirements.', te: 'ఈ అంచనా కేవలం సూచన మాత్రమే; ఇది శాస్త్రీయ పోషక ప్రమాణాలను ప్రభావితం చేయదు.' },
    { key: 'whatFeedsDoYouHavePrompt', en: 'Step 2: What feeds do you have available?', te: 'దశ 2: మీ వద్ద ఏ దాణా పదార్థాలు అందుబాటులో ఉన్నాయి?' },
    { key: 'whatFeedsDoYouHaveDesc', en: 'Select the ingredients available to you (at your farm or in your local market) and enter your stock quantity in kg. If you currently have no stock, enter 0 — the system will prioritize them from the local market!', te: 'మీ వద్ద లేదా స్థానిక మార్కెట్లో అందుబాటులో ఉన్న దాణా పదార్థాలను ఎంచుకోండి మరియు నిల్వ పరిమాణాన్ని (కిలోలలో) నమోదు చేయండి. ప్రస్తుతం నిల్వ లేకపోతే 0 నమోదు చేయండి — సిస్టమ్ వాటికి స్థానిక మార్కెట్ నుండి ప్రాధాన్యత ఇస్తుంది!' },
    { key: 'feedsAvailableToYou', en: 'Feeds Available to You', te: 'మీ వద్ద అందుబాటులో ఉన్న దాణా పదార్థాలు' },
    { key: 'feedsAvailableDesc', en: 'Prioritized in your feed ration', te: 'మీ దాణా ప్రణాళికలో ప్రాధాన్యత ఇవ్వబడింది' },
    { key: 'remainingCatalogFeeds', en: 'Remaining Feeds in Catalog', te: 'మిగిలిన మార్కెట్ దాణా పదార్థాలు' },
    { key: 'remainingFeedsDesc', en: 'These feeds will only be used if your selected available feeds cannot satisfy ICAR nutrition requirements.', te: 'మీ వద్ద ఉన్న దాణా పదార్థాలు ICAR పోషక అవసరాలను తీర్చలేకపోతే మాత్రమే ఇవి ఉపయోగించబడతాయి.' },
    { key: 'addCommonFeeds', en: '+ Add Common Feeds', te: '+ సాధారణ దాణా పదార్థాలను జోడించండి' },
    { key: 'addAllMarketFeeds', en: 'Select All Market Feeds', te: 'అన్ని మార్కెట్ దాణాలను ఎంచుకోండి' },
    { key: 'clearSelection', en: 'Clear', te: 'ఖాళీ చేయండి' },
    { key: 'onFarmStockFree', en: 'On-Farm Stock (₹0 Free)', te: 'ఇంట్లోని నిల్వ (₹0 ఉచితం)' },
    { key: 'localMarketFeed', en: 'Local Market Feed', te: 'స్థానిక మార్కెట్ దాణా' },
    { key: 'marketSupplement', en: 'Market Supplement', te: 'మార్కెట్ అనుబంధం' },
    { key: 'priority1', en: 'Priority 1 (Stock)', te: 'ప్రాధాన్యత 1 (నిల్వ)' },
    { key: 'priority2', en: 'Priority 2 (Market)', te: 'ప్రాధాన్యత 2 (మార్కెట్)' },
    { key: 'priority3', en: 'Priority 3 (Backup)', te: 'ప్రాధాన్యత 3 (బ్యాకప్)' },
    { key: 'addToMyFeeds', en: '+ Add to My Feeds', te: '+ నా దాణా జాబితాకు జోడించు' },
    { key: 'stockPricedZero', en: 'Stock is ₹0', te: 'నిల్వ ధర ₹0' },
    { key: 'priorityNoticeWithStock', en: 'Quantity Optimizer Active: You entered on-farm stock ({stockKg} kg). Stock ingredients are considered at ₹0 cost! The system prioritizes utilizing your available stock first.', te: 'క్వాంటిటీ ఆప్టిమైజర్ సక్రియంగా ఉంది: మీరు {stockKg} కిలోల నిల్వను ₹0 ధరకు నమోదు చేశారు. సిస్టమ్ మీ నిల్వకు మొదటి ప్రాధాన్యత ఇస్తుంది!' },
    { key: 'priorityNoticeNoStock', en: 'Priority Optimization Active: {count} feeds selected with no stock. High priority given to these available feeds in your local market; remaining feeds will only be used if needed to satisfy ICAR nutrition requirements.', te: 'ప్రాధాన్యత ఆప్టిమైజేషన్ సక్రియంగా ఉంది: {count} దాణా పదార్థాలు ఎంచుకోబడ్డాయి (ప్రస్తుతం నిల్వ లేదు). స్థానిక మార్కెట్ నుండి వీటికి అధిక ప్రాధాన్యత ఇవ్వబడుతుంది; ICAR పోషక ప్రమాణాల కోసం అవసరమైతేనే మిగిలినవి తీసుకోబడతాయి.' },
    { key: 'btnFormulateStock', en: 'Formulate Plan with Stock (₹0)', te: 'నిల్వతో ప్రణాళిక రూపొందించండి (₹0)' },
    { key: 'btnFormulateAvailable', en: 'Formulate Plan with Available Feeds', te: 'అందుబాటులో ఉన్న దాణాతో ప్రణాళిక రూపొందించండి' },
    { key: 'btnFormulateCost', en: 'Formulate Least-Cost Plan', te: 'కనిష్ట వ్యయ దాణా ప్రణాళికను లెక్కించండి' },
    { key: 'fromStockFree', en: 'from stock (free)', te: 'నిల్వ నుండి (ఉచితం)' },
    { key: 'stockUtilizedFreeNote', en: 'on-farm stock utilized at ₹0 cost', te: 'ఇంట్లోని నిల్వ ₹0 ఖర్చుతో ఉపయోగించబడింది' },
    { key: 'stepIngredientsHeading', en: 'Feed Ingredients & Daily Feeding', te: 'దాణా పదార్థాలు & రోజువారీ ఆహారం' },
    { key: 'feedIngredientLabel', en: 'Feed Ingredient:', te: 'దాణా పదార్థం:' },
    { key: 'selectFeedPlaceholder', en: '-- Select feed to add --', te: '-- దాణాను ఎంచుకోండి --' },
    { key: 'dailyFedLabel', en: 'Daily Fed (kg/day):', te: 'రోజూ ఇచ్చేది (కిలోలు/రోజు):' },
    { key: 'stockQtyLabel', en: 'Total Stock (kg):', te: 'మొత్తం నిల్వ (కిలోలు):' },
    { key: 'btnAddFeed', en: '+ Add Feed', te: '+ దాణా జోడించండి' },
    { key: 'noFeedsAddedPrompt', en: 'No feeds added yet. Select a feed above and click "+ Add Feed", or click "+ Common Feeds".', te: 'ఇంకా ఏ దాణా జోడించలేదు. పైన దాణాను ఎంచుకుని "+ దాణా జోడించండి" పై క్లిక్ చేయండి, లేదా "+ సాధారణ దాణాలు" క్లిక్ చేయండి.' },
    { key: 'thIngredient', en: 'Feed Ingredient', te: 'దాణా పదార్థం' },
    { key: 'thCategory', en: 'Type', te: 'రకం' },
    { key: 'thDailyFed', en: 'Daily Fed (kg/day)', te: 'రోజూ ఇచ్చేది (కిలోలు)' },
    { key: 'thTotalStock', en: 'Stock (kg)', te: 'నిల్వ (కిలోలు)' },
    { key: 'thPrice', en: 'Price (₹/kg)', te: 'ధర (₹/కిలో)' },
    { key: 'thSource', en: 'Status', te: 'స్థితి' },
    { key: 'inStockFree', en: 'Stock (Free)', te: 'నిల్వ (ఉచితం)' },
    { key: 'localMarket', en: 'Market', te: 'మార్కెట్' },
    { key: 'nutrientGapTitle', en: 'Nutrient Gap Analysis (Daily Feeding Difference)', te: 'పోషకాల వ్యత్యాస విశ్లేషణ (రోజువారీ దాణా తేడా)' },
    { key: 'nutrientGapSubtitle', en: 'Compare what you currently feed daily against your animal\'s ICAR nutritional requirements.', te: 'మీ పశువుకు రోజూ ఇచ్చే దాణాను ICAR పోషక అవసరాలతో సరిపోల్చండి.' },
    { key: 'thNutrient', en: 'Nutrient', te: 'పోషకం' },
    { key: 'thRequired', en: 'Animal Needs (ICAR)', te: 'పశువు అవసరం (ICAR)' },
    { key: 'thCurrentFed', en: 'Current Daily Fed', te: 'ప్రస్తుతం రోజూ ఇచ్చేది' },
    { key: 'thGap', en: 'Difference / Gap', te: 'తేడా / లోటు' },
    { key: 'thGapStatus', en: 'Status', te: 'స్థితి' },
    { key: 'statusDeficit', en: 'Deficit', te: 'లోటు' },
    { key: 'statusBalanced', en: 'Balanced', te: 'సరిపోయింది' },
    { key: 'statusSurplus', en: 'Surplus', te: 'అధికం' },
    { key: 'statusNotEntered', en: 'Enter daily kg', te: 'రోజూ ఇచ్చే కిలోలను నమోదు చేయండి' },
    { key: 'nutrientDm', en: 'Dry Matter (DM)', te: 'ఎండు పదార్థం (Dry Matter)' },
    { key: 'nutrientTdn', en: 'Energy (TDN)', te: 'జీర్ణమయ్యే పోషకాలు (TDN)' },
    { key: 'nutrientCp', en: 'Crude Protein (CP)', te: 'ముడి ప్రొటీన్ (Crude Protein)' },
    { key: 'nutrientGapResolved', en: 'Nutrient Gap Resolved', te: 'పోషకాల లోటు పరిష్కారం' },
    { key: 'nutrientGapResolvedDesc', en: 'Comparison of your initial daily feeding against the balanced ICAR formulation.', te: 'మీరు రోజూ ఇచ్చిన దాణా మరియు సమతుల్య ICAR ప్రణాళిక పోలిక.' },
    { key: 'btnFormulateRation', en: 'Formulate Balanced Ration', te: 'సమతుల్య దాణా ప్రణాళికను రూపొందించండి' },
    { key: 'btnBack', en: '← Back', te: '← వెనుకకు' },
    { key: 'useAllMarketFeeds', en: 'All Market Feeds', te: 'అన్ని మార్కెట్ దాణాలు' },
    { key: 'clear', en: 'Clear', te: 'ఖాళీ చేయండి' },
    { key: 'initialDailyFeeding', en: 'Initial Daily Feeding', te: 'ప్రస్తుతం రోజూ ఇచ్చేది' },
    { key: 'initialDeficitGap', en: 'Initial Deficit / Gap', te: 'ప్రారంభ లోటు / తేడా' },
    { key: 'balancedPlanDelivered', en: 'Balanced Plan (Delivered)', te: 'సమతుల్య ప్రణాళిక (అందించినది)' },
    { key: 'statusMet', en: 'Met', te: 'సరిపోయింది' },
    { key: 'balanced100Met', en: '100% Met (Balanced)', te: 'సమతుల్యం (100% అందింది)' },
    { key: 'nutrientDeficitDetected', en: 'Nutrient Deficit Detected', te: 'పోషకాల లోటు గుర్తించబడింది' },
    { key: 'nutritionalNeedsMet', en: 'Nutritional Needs Met', te: 'పోషక అవసరాలు సమకూరాయి' },
    { key: 'deficitAdviceText', en: 'Your current daily feeding leaves a nutritional deficit. Formulating a balanced plan will bridge this gap using your stock at ₹0 cost.', te: 'మీ ప్రస్తుత రోజువారీ దాణాలో పోషకాల లోటు ఉంది. సమతుల్య ప్రణాళికను రూపొందించడం ద్వారా ఈ లోటును పూడ్చవచ్చు (ఇంట్లోని నిల్వ ₹0 ఉచితం).' },
    { key: 'balancedAdviceText', en: 'Your current daily feeding meets requirements. Formulating a plan will optimize ingredient proportions at the lowest possible cost.', te: 'మీ ప్రస్తుత రోజువారీ దాణా పోషక అవసరాలను తీరుస్తోంది. కనిష్ట వ్యయంతో ప్రణాళికను ఆప్టిమైజ్ చేయవచ్చు.' },
    { key: 'enterDailyPromptTip', en: 'Tip: Enter your daily feeding kg in the table above to see how well it meets your animal\'s nutritional requirements.', te: 'సూచన: మీ పశువు పోషక అవసరాలు ఎంతవరకు అందుతున్నాయో చూడటానికి పై పట్టికలో రోజూ ఇచ్చే కిలోలను నమోదు చేయండి.' },
  ];

  for (const f of fixes) {
    await sequelize.query(
      'INSERT INTO translations (`key`, `category`, `en`, `te`, `created_at`, `updated_at`) VALUES (:key, \'wizard_step2\', :en, :te, NOW(), NOW()) ON DUPLICATE KEY UPDATE `en` = VALUES(`en`), `te` = VALUES(`te`), `updated_at` = NOW()',
      { replacements: f }
    );
  }

  console.log('Fixed Telugu strings.');
  await sequelize.close();
}

cleanTranslations().catch((err) => {
  console.error(err);
  process.exit(1);
});

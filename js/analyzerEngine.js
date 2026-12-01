// Swasth Sakhi: Non-Medical Educational Lab & Imaging Result Literacy Engine
// Strictly educational wellness literacy: translates numbers into plain language,
// applies life-phase & Asian-Indian reference context, and generates Doctor Visit Questions.
// Does NOT diagnose conditions or prescribe treatments/dosages.

export const BIOMARKERS_SPEC = [
  {
    key: 'hemoglobin',
    label: 'Hemoglobin (Hb)',
    plainMeaning: 'Oxygen-carrying red blood cell protein',
    unit: 'g/dL',
    step: '0.1',
    placeholder: 'e.g. 11.4',
    scaleMin: 7,
    scaleMax: 16.5,
    evaluate(val, phase) {
      const lowCutoff = phase === 'pregnancy' ? 11.0 : 12.0;
      if (val < 9.0) {
        return {
          status: 'discuss_soon',
          badge: 'Markedly Below Reference',
          explain: `At ${val} g/dL, Hemoglobin is well below the ${lowCutoff} g/dL reference for ${phase === 'pregnancy' ? 'pregnancy' : 'adult women'}.`,
          foodLifestyle: 'Pair iron-rich Indian foods (ragi, rajma, kala chana, Til/sesame, greens) with lemon/amla (Vitamin C), and keep tea/coffee 1 hour away from meals.',
          doctorQuestion: `My Hemoglobin is ${val} g/dL. Should we check peripheral smear, Ferritin, B12, and investigate any hidden blood loss?`
        };
      }
      if (val < lowCutoff) {
        return {
          status: 'attention',
          badge: 'Below Reference (<' + lowCutoff + ' g/dL)',
          explain: `57% of Indian women fall in this mild-to-moderate low Hemoglobin zone (<${lowCutoff} g/dL), often causing normalized tiredness, breathlessness, or hair fall.`,
          foodLifestyle: 'Combine dietary iron + Vitamin C at lunch/dinner; avoid taking calcium and iron at the exact same meal as they compete for absorption.',
          doctorQuestion: `My Hemoglobin (${val} g/dL) is below ${lowCutoff} g/dL. What is the root cause (iron store depletion, B12, heavy cycles, or thalassemia trait)?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Within Female Reference (≥' + lowCutoff + ' g/dL)',
        explain: `${val} g/dL meets the ≥${lowCutoff} g/dL WHO/ICMR benchmark for women (note: some generic lab templates print the 13.0–17.0 g/dL adult male range by default). Tip: check Serum Ferritin too, as iron reserves can dip first.`,
        foodLifestyle: 'Maintain balanced protein, greens, pulses, and Vitamin C intake.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'platelet_count',
    label: 'Platelet Count (PLT)',
    plainMeaning: 'Blood clotting cell count on CBC',
    unit: '/cumm',
    step: '1000',
    placeholder: 'e.g. 210000',
    scaleMin: 40000,
    scaleMax: 450000,
    evaluate(val) {
      if (val < 100000) {
        return {
          status: 'discuss_soon',
          badge: 'Markedly Low Platelets (<1,00,000)',
          explain: `A platelet count of ${val.toLocaleString('en-IN')} /cumm is well below the typical 1,50,000–4,10,000 /cumm reference (thrombocytopenia). In India this can follow viral fevers (like dengue), Vitamin B12/folate deficiency, pregnancy shifts, or occasional platelet clumping in the sample tube.`,
          foodLifestyle: 'Avoid self-medicating with painkillers like ibuprofen/aspirin (which affect platelets) and have a physician review this report promptly.',
          doctorQuestion: `My Platelet Count is low at ${val.toLocaleString('en-IN')} /cumm. Should we confirm with a manual peripheral blood smear and check for viral or B12/folate causes?`
        };
      }
      if (val < 150000) {
        return {
          status: 'attention',
          badge: 'Mildly Below Reference (<1,50,000)',
          explain: `${val.toLocaleString('en-IN')} /cumm sits mildly below the 1,50,000 /cumm lower cutoff (mild low platelets can also appear benignly in late pregnancy or with B12 deficiency).`,
          foodLifestyle: 'Keep hydrated, note any easy bruising or gum bleeding, and share with your doctor for repeat trend tracking.',
          doctorQuestion: `My Platelet Count is ${val.toLocaleString('en-IN')} /cumm. When should I repeat a CBC or peripheral smear to monitor the trend?`
        };
      }
      if (val > 450000) {
        return {
          status: 'attention',
          badge: 'Elevated Platelets (>4,50,000)',
          explain: `Platelets at ${val.toLocaleString('en-IN')} /cumm sit above 4,50,000 /cumm. In Indian women, reactive platelet elevation very commonly accompanies underlying iron-deficiency anemia or recent inflammation.`,
          foodLifestyle: 'Check Hemoglobin and Serum Ferritin alongside this CBC and review with your physician.',
          doctorQuestion: `My Platelet Count is ${val.toLocaleString('en-IN')} /cumm. Could iron deficiency or inflammation be driving a reactive rise?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Within Reference (1.5L–4.5L)',
        explain: `${val.toLocaleString('en-IN')} /cumm is comfortably within standard healthy platelet limits.`,
        foodLifestyle: 'Maintain balanced hydration, folate-rich greens, and B12 intake.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'mcv',
    label: 'Mean Corpuscular Volume (MCV)',
    plainMeaning: 'Average red blood cell size (iron vs B12 clue)',
    unit: 'fL',
    step: '0.1',
    placeholder: 'e.g. 88',
    scaleMin: 60,
    scaleMax: 115,
    evaluate(val) {
      if (val < 80) {
        return {
          status: 'attention',
          badge: 'Microcytic / Small Red Cells (<80 fL)',
          explain: `MCV of ${val} fL means red blood cells are smaller than average, classically seen in iron store depletion or beta-thalassemia trait.`,
          foodLifestyle: 'Pair with Serum Ferritin before starting prolonged high-dose iron, especially if family members carry thalassemia trait.',
          doctorQuestion: `My MCV is low at ${val} fL. Should we check Serum Ferritin and HPLC (thalassemia screen) to pinpoint the cause?`
        };
      }
      if (val > 100) {
        return {
          status: 'attention',
          badge: 'Macrocytic / Larger Red Cells (>100 fL)',
          explain: `MCV of ${val} fL means red cells are larger than usual, a classic sign of Vitamin B12 or folate deficiency (or sluggish thyroid).`,
          foodLifestyle: 'Include curd, paneer, milk, greens, and check Vitamin B12 and TSH levels.',
          doctorQuestion: `My MCV is ${val} fL (>100 fL). Should we check Vitamin B12, folate, and thyroid function?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Normal Red Cell Size (80–100 fL)',
        explain: `${val} fL reflects healthy average red blood cell volume (note: combined iron + B12 deficiency can occasionally average out to a normal MCV).`,
        foodLifestyle: 'Keep steady iron, folate, and B12 sources in daily home meals.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'pcv',
    label: 'Packed Cell Volume (PCV / Hematocrit)',
    plainMeaning: 'Percentage of blood volume made up of red cells',
    unit: '%',
    step: '0.1',
    placeholder: 'e.g. 39.5',
    scaleMin: 26,
    scaleMax: 54,
    evaluate(val, phase) {
      const lowCut = phase === 'pregnancy' ? 33 : 36;
      if (val < lowCut) {
        return {
          status: 'attention',
          badge: `Below Female Reference (<${lowCut}%)`,
          explain: `PCV of ${val}% is below the ${lowCut}% female threshold, tracking closely with low Hemoglobin or hemodilution.`,
          foodLifestyle: 'Review alongside Hemoglobin, MCV, and Ferritin.',
          doctorQuestion: `My PCV (${val}%) is below ${lowCut}%. How does this correlate with my Hemoglobin and iron stores?`
        };
      }
      if (val > 48) {
        return {
          status: 'attention',
          badge: 'Above Typical Female Range (>48%)',
          explain: `PCV of ${val}% sits slightly above the usual 36–48% female range; mild morning dehydration before a blood draw is the most common benign reason.`,
          foodLifestyle: 'Ensure good daily water intake (plain water are allowed before fasting draws) and correlate with your doctor.',
          doctorQuestion: `My PCV is ${val}%. Could this simply reflect dehydration at the time of blood collection, or should we recheck?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Within Female Reference (36–48%)',
        explain: `${val}% represents a balanced red blood cell volume fraction.`,
        foodLifestyle: 'Stay well hydrated and maintain balanced iron/protein nutrition.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'wbc_total',
    label: 'Total WBC Count (TLC)',
    plainMeaning: 'Infection-fighting white blood cell count',
    unit: '/cumm',
    step: '100',
    placeholder: 'e.g. 7500',
    scaleMin: 2500,
    scaleMax: 15000,
    evaluate(val, phase) {
      const highCut = phase === 'pregnancy' ? 15000 : 11000;
      if (val < 4000) {
        return {
          status: 'attention',
          badge: 'Low WBC (<4,000 /cumm)',
          explain: `Total WBC of ${val.toLocaleString('en-IN')} /cumm is below 4,000 /cumm, sometimes seen after viral illnesses or with B12/folate deficiency.`,
          foodLifestyle: 'Prioritize rest, hygiene, and cooked home meals, and discuss with your doctor.',
          doctorQuestion: `My Total WBC count is ${val.toLocaleString('en-IN')} /cumm. Should we review the differential count and recheck?`
        };
      }
      if (val > highCut) {
        return {
          status: 'attention',
          badge: `Elevated WBC (>${highCut.toLocaleString('en-IN')})`,
          explain: `Total WBC of ${val.toLocaleString('en-IN')} /cumm exceeds ${highCut.toLocaleString('en-IN')} /cumm, typically pointing to an active infection, inflammation, or stress response.`,
          foodLifestyle: 'Correlate with any fever, urinary burning, cough, or dental/localized inflammation at your consult.',
          doctorQuestion: `My Total WBC count is ${val.toLocaleString('en-IN')} /cumm. Does my differential count point toward an infection we should evaluate?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Within Reference (4,000–11,000)',
        explain: `${val.toLocaleString('en-IN')} /cumm sits cleanly inside the standard white blood cell reference window.`,
        foodLifestyle: 'Maintain sleep quality, balanced protein, and seasonal nutrition.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'rdw',
    label: 'RDW (Red Cell Variation)',
    plainMeaning: 'Early indicator of uneven red cell sizes',
    unit: '%',
    step: '0.1',
    placeholder: 'e.g. 13.4',
    scaleMin: 10.5,
    scaleMax: 20,
    evaluate(val) {
      if (val > 14.5) {
        return {
          status: 'attention',
          badge: 'Elevated Variation (>14.5%)',
          explain: `RDW of ${val}% indicates mixed-size red cells (anisocytosis), often one of the earliest CBC clues of developing iron or Vitamin B12 depletion.`,
          foodLifestyle: 'Check Serum Ferritin and Vitamin B12 to catch nutrient dips early.',
          doctorQuestion: `My RDW is elevated at ${val}%. Should we check Ferritin and B12 to catch early nutritional deficiency?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Uniform Cell Size (11.5–14.5%)',
        explain: `${val}% shows consistent red blood cell size distribution.`,
        foodLifestyle: 'Continue steady iron, folate, and B12 nutrition.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'rbc_count',
    label: 'Total RBC Count',
    plainMeaning: 'Red blood cell concentration',
    unit: 'mill/cumm',
    step: '0.1',
    placeholder: 'e.g. 4.5',
    scaleMin: 3.0,
    scaleMax: 6.0,
    evaluate(val) {
      if (val < 3.8) {
        return {
          status: 'attention',
          badge: 'Below Female Reference (<3.8)',
          explain: `RBC count of ${val} mill/cumm is below the typical 3.8–5.2 mill/cumm adult female range.`,
          foodLifestyle: 'Evaluate together with Hemoglobin, MCV, Ferritin, and Vitamin B12.',
          doctorQuestion: `My Total RBC count is ${val} mill/cumm. How does this fit with my Hemoglobin and MCV?`
        };
      }
      if (val > 5.5) {
        return {
          status: 'attention',
          badge: 'Above Typical Female Range (>5.5)',
          explain: `RBC count of ${val} mill/cumm is above 5.5 mill/cumm (note: high RBC with low MCV <80 fL is a classic benign pattern in thalassemia trait; mild dehydration can also raise RBC).`,
          foodLifestyle: 'Stay well hydrated and correlate with MCV and Hemoglobin.',
          doctorQuestion: `My RBC count is ${val} mill/cumm. Could this reflect hydration status or thalassemia trait alongside my MCV?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Within Reference (3.8–5.5)',
        explain: `${val} mill/cumm sits within expected adult red blood cell limits.`,
        foodLifestyle: 'Maintain balanced hydration and nutrient-dense meals.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'ferritin',
    label: 'Serum Ferritin (Iron Stores)',
    plainMeaning: 'Stored body iron reserve bank',
    unit: 'ng/mL',
    step: '1',
    placeholder: 'e.g. 18',
    scaleMin: 2,
    scaleMax: 160,
    evaluate(val) {
      if (val < 15) {
        return {
          status: 'discuss_soon',
          badge: 'Depleted Iron Reserves (<15)',
          explain: `Ferritin of ${val} ng/mL indicates near-empty stored iron reserves, even if Hemoglobin still looks borderline normal.`,
          foodLifestyle: 'Prioritize iron + Vitamin C pairing (lemon squeezed over dal/palak) and discuss replenishment with your doctor.',
          doctorQuestion: `My Serum Ferritin is ${val} ng/mL. How should we safely rebuild my iron stores and address why they are dropping?`
        };
      }
      if (val < 30) {
        return {
          status: 'attention',
          badge: 'Low-Normal Reserve (15–29)',
          explain: `Many Indian lab sheets print "13–150 ng/mL" as normal, yet clinical studies note diffuse hair shedding, restless legs, and fatigue often persist when Ferritin sits below 30–40 ng/mL.`,
          foodLifestyle: 'Focus on iron-dense meals (garden cress/halim seeds, roasted chana, curry leaves) away from chai/coffee.',
          doctorQuestion: `Even though ${val} ng/mL is near the lower lab cutoff, could low iron reserves explain fatigue or hair fall for me?`
        };
      }
      if (val > 150) {
        return {
          status: 'attention',
          badge: 'Above Typical Female Range',
          explain: `Ferritin (${val} ng/mL) can rise either from excess iron supplementation or as an acute-phase marker of inflammation/fatty liver.`,
          foodLifestyle: 'Pause any unprescribed iron tonics until reviewed by your physician.',
          doctorQuestion: `My Ferritin is elevated at ${val} ng/mL. Does this reflect inflammation/metabolic changes or iron overload?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Healthy Iron Reserve (30–150)',
        explain: `${val} ng/mL reflects well-cushioned iron reserves.`,
        foodLifestyle: 'Continue steady dietary iron & protein habits.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'tsh',
    label: 'TSH (Thyroid Stimulating Hormone)',
    plainMeaning: 'Master thyroid signaling hormone',
    unit: 'mIU/L',
    step: '0.05',
    placeholder: 'e.g. 4.2',
    scaleMin: 0.1,
    scaleMax: 10,
    evaluate(val, phase) {
      const pregSensitive = phase === 'pre_pregnancy' || phase === 'pregnancy';
      if (val < 0.4) {
        return {
          status: 'attention',
          badge: 'Low TSH (<0.4 mIU/L)',
          explain: `Low TSH (${val} mIU/L) can reflect an overactive thyroid (hyperthyroidism), postpartum thyroiditis phase, or slightly high thyroid tablet strength.`,
          foodLifestyle: 'Note any palpitations, heat intolerance, tremors, or sudden weight loss to share at your consult.',
          doctorQuestion: `My TSH is ${val} mIU/L. Should we check Free T3/Free T4 or review my thyroid medication?`
        };
      }
      if (pregSensitive && val > 2.5) {
        return {
          status: 'attention',
          badge: 'Pre-Conception / Pregnancy Review (>2.5)',
          explain: `While general labs list up to 4.5 mIU/L as normal, FOGSI/endocrine guidelines often evaluate TSH >2.5–3.0 mIU/L closely when planning pregnancy or in Trimester 1.`,
          foodLifestyle: 'Keep morning routines consistent; ensure iodized salt in home cooking.',
          doctorQuestion: `Since I am in ${phase === 'pregnancy' ? 'pregnancy' : 'pre-pregnancy planning'}, should we optimize my TSH (${val} mIU/L) and check Anti-TPO antibodies?`
        };
      }
      if (val > 4.5) {
        return {
          status: 'discuss_soon',
          badge: 'Elevated TSH (>4.5 mIU/L)',
          explain: `TSH of ${val} mIU/L sits above typical adult reference (~0.45–4.5 mIU/L), suggesting sluggish thyroid signaling (subclinical or clinical hypothyroidism), 4–5× more common in Indian women.`,
          foodLifestyle: 'Avoid raw goitrogenic mega-juices on an empty stomach; check Vitamin D & lipids as hypothyroidism raises LDL.',
          doctorQuestion: `My TSH is ${val} mIU/L. Could we check Free T4 and Anti-TPO to decide whether monitoring or treatment is appropriate?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Within Typical Range',
        explain: `${val} mIU/L is within expected thyroid reference limits for your current stage.`,
        foodLifestyle: 'Recheck annually (or if cycle/energy shifts occur).',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'hba1c',
    label: 'HbA1c (3-Month Blood Sugar Avg)',
    plainMeaning: '8–12 week average blood glucose',
    unit: '%',
    step: '0.1',
    placeholder: 'e.g. 5.8',
    scaleMin: 4.2,
    scaleMax: 9.0,
    evaluate(val) {
      if (val >= 6.5) {
        return {
          status: 'discuss_soon',
          badge: 'Diabetic Reference Zone (≥6.5%)',
          explain: `HbA1c of ${val}% reflects elevated 3-month average glucose in the diabetic reference range (note: severe iron/B12 anemia can also slightly skew HbA1c).`,
          foodLifestyle: 'Walk 15 minutes after meals, prioritize protein/fiber before rotis/rice, and consult a physician promptly.',
          doctorQuestion: `My HbA1c is ${val}%. Let’s confirm with fasting/post-meal glucose and build a structured management plan.`
        };
      }
      if (val >= 5.7) {
        return {
          status: 'attention',
          badge: 'Pre-Diabetes Window (5.7–6.4%)',
          explain: `${val}% falls in the early insulin-resistance / pre-diabetes window, the #1 most reversible stage through movement, muscle building, and meal sequencing!`,
          foodLifestyle: 'Eat sabzi + dal/curd/paneer/eggs first on your plate before rice/roti; add 3 days/week of strength exercises.',
          doctorQuestion: `My HbA1c is ${val}% in the pre-diabetic range. What lifestyle targets and retest timeline should I follow?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Healthy Glycemic Range (<5.7%)',
        explain: `${val}% indicates steady 3-month blood glucose regulation.`,
        foodLifestyle: 'Keep post-meal walks and muscle-preserving protein intake active.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'fasting_glucose',
    label: 'Fasting Blood Glucose (FBS)',
    plainMeaning: 'Morning blood sugar after overnight fast',
    unit: 'mg/dL',
    step: '1',
    placeholder: 'e.g. 96',
    scaleMin: 65,
    scaleMax: 160,
    evaluate(val, phase) {
      const upper = phase === 'pregnancy' ? 92 : 99;
      if (val >= 126) {
        return {
          status: 'discuss_soon',
          badge: 'Elevated Fasting Glucose (≥126)',
          explain: `Fasting glucose of ${val} mg/dL exceeds the 126 mg/dL threshold.`,
          foodLifestyle: 'Confirm 8–10 hour overnight fast and review alongside HbA1c with your doctor.',
          doctorQuestion: `My fasting blood sugar is ${val} mg/dL. What confirmatory tests and steps do you recommend?`
        };
      }
      if (val > upper) {
        return {
          status: 'attention',
          badge: `Borderline Fasting (> ${upper} mg/dL)`,
          explain: `${val} mg/dL is slightly above the ${upper} mg/dL reference (${phase === 'pregnancy' ? 'stricter antenatal target' : 'impaired fasting glucose 100–125'}).`,
          foodLifestyle: 'Earlier dinners (2.5–3 hours before sleep) and a 15-minute post-dinner stroll noticeably help morning fasting numbers.',
          doctorQuestion: `My fasting glucose is ${val} mg/dL. Should we pair this with a 2-hour post-meal / OGTT check?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Within Reference Range',
        explain: `${val} mg/dL is comfortably within normal morning fasting limits.`,
        foodLifestyle: 'Maintain regular meal timing and hydration.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'fasting_insulin',
    label: 'Fasting Serum Insulin',
    plainMeaning: 'Baseline metabolic & PCOS insulin signal',
    unit: 'µIU/mL',
    step: '0.1',
    placeholder: 'e.g. 13.5',
    scaleMin: 2,
    scaleMax: 30,
    evaluate(val) {
      if (val > 12) {
        return {
          status: 'attention',
          badge: 'Elevated Insulin Signal (>12 µIU/mL)',
          explain: `Even if lab sheets print up to 24 µIU/mL, fasting insulin at ${val} µIU/mL suggests your pancreas is working extra hard to keep blood sugar normal (classic in South Asian PCOS & perimenopause).`,
          foodLifestyle: 'Cut liquid sugars/packaged juices, pair carbs with protein, and build leg/core muscle (muscle acts as a glucose sponge).',
          doctorQuestion: `My Fasting Insulin is ${val} µIU/mL. Does this indicate insulin resistance contributing to my cycle or metabolic pattern?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Sensitive Insulin Response',
        explain: `${val} µIU/mL reflects calm baseline fasting insulin demand.`,
        foodLifestyle: 'Continue strength & aerobic activity.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'vit_d',
    label: '25-OH Vitamin D',
    plainMeaning: 'Calcium absorption & bone health vitamin',
    unit: 'ng/mL',
    step: '1',
    placeholder: 'e.g. 16',
    scaleMin: 4,
    scaleMax: 80,
    evaluate(val) {
      if (val < 20) {
        return {
          status: 'discuss_soon',
          badge: 'Deficient (<20 ng/mL)',
          explain: `${val} ng/mL is in the Vitamin D deficiency bracket (shared by 70–90% of Indian women), limiting bone calcium uptake and aggravating body aches.`,
          foodLifestyle: 'Vitamin D is fat-soluble, doctors typically pair a guided loading/maintenance schedule with healthy dietary fats and morning sunlight.',
          doctorQuestion: `My Vitamin D is ${val} ng/mL. What safe replenishment schedule and maintenance plan should I follow?`
        };
      }
      if (val < 30) {
        return {
          status: 'attention',
          badge: 'Insufficient (20–29 ng/mL)',
          explain: `${val} ng/mL sits just short of the ≥30 ng/mL bone-protective sufficiency zone.`,
          foodLifestyle: 'Include fortified milk/curd, mushrooms, or eggs and discuss maintenance support with your doctor.',
          doctorQuestion: `My Vitamin D is ${val} ng/mL. Should we top it up into the 30–50 ng/mL sufficiency window?`
        };
      }
      if (val > 100) {
        return {
          status: 'discuss_soon',
          badge: 'Excess / Toxicity Alert (>100)',
          explain: `${val} ng/mL is dangerously high (usually from unsupervised high-dose weekly sachets/injections taken too long).`,
          foodLifestyle: 'Stop any Vitamin D supplements immediately and consult your physician to check serum calcium.',
          doctorQuestion: `My Vitamin D reached ${val} ng/mL. Should we check Serum Calcium and pause supplementation?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Sufficient (30–60+ ng/mL)',
        explain: `${val} ng/mL supports healthy calcium absorption, bone remodeling, and muscle strength.`,
        foodLifestyle: 'Recheck once a year to avoid slipping back into deficiency.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'vit_b12',
    label: 'Serum Vitamin B12',
    plainMeaning: 'Nerve comfort, red blood cell & energy vitamin',
    unit: 'pg/mL',
    step: '5',
    placeholder: 'e.g. 195',
    scaleMin: 80,
    scaleMax: 800,
    evaluate(val) {
      if (val < 200) {
        return {
          status: 'discuss_soon',
          badge: 'Deficient (<200 pg/mL)',
          explain: `${val} pg/mL is below standard B12 sufficiency, a frequent cause of fatigue, mouth ulcers, low mood, and pins-and-needles in hands/feet.`,
          foodLifestyle: 'Include curd, buttermilk, paneer, milk, fortified foods (or eggs/fish if non-veg), and ask your doctor about restoration.',
          doctorQuestion: `My Vitamin B12 is ${val} pg/mL. What form of B12 replenishment do you advise for me?`
        };
      }
      if (val < 300) {
        return {
          status: 'attention',
          badge: 'Borderline Zone (200–299 pg/mL)',
          explain: `While >200 pg/mL clears the lowest lab bar, neurological & energy wellness is typically stronger above 300–350 pg/mL, especially on vegetarian diets or Metformin.`,
          foodLifestyle: 'Boost daily fermented dairy (dahi/chaas), paneer, or nutritional yeast.',
          doctorQuestion: `My B12 is ${val} pg/mL in the 200–300 borderline window. Would addressing this help energy or nerve comfort?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Healthy B12 Reserve (≥300)',
        explain: `${val} pg/mL indicates comfortable Vitamin B12 reserves.`,
        foodLifestyle: 'Keep steady dietary B12 sources in daily meals.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'ldl',
    label: 'LDL Cholesterol ("Bad" Cholesterol)',
    plainMeaning: 'Artery-plaque forming cholesterol fraction',
    unit: 'mg/dL',
    step: '1',
    placeholder: 'e.g. 135',
    scaleMin: 50,
    scaleMax: 210,
    evaluate(val, phase) {
      if (val >= 160) {
        return {
          status: 'discuss_soon',
          badge: 'High LDL (≥160 mg/dL)',
          explain: `LDL of ${val} mg/dL is elevated. Note: untreated hypothyroidism and menopause estrogen drop both push LDL sharply upward!`,
          foodLifestyle: 'Swap deep-fried snacks & excess vanaspati/reheated oils for soluble fiber (oats, barley/jau, flaxseed/alsi, walnuts, methi) and check TSH.',
          doctorQuestion: `My LDL cholesterol is ${val} mg/dL. Could thyroid or menopausal shifts be contributing, and what is my personal cardiac target?`
        };
      }
      if (val >= 130 || ((phase === 'post_menopause' || phase === 'senior') && val >= 115)) {
        return {
          status: 'attention',
          badge: 'Borderline High LDL',
          explain: `At ${val} mg/dL, LDL deserves proactive nutrition & heart-risk attention, especially as South Asians carry higher risk at moderate LDL levels.`,
          foodLifestyle: 'Add 1 tbsp ground flaxseed/chia, daily brisk walking, and plenty of soluble-fiber vegetables & dals.',
          doctorQuestion: `With LDL at ${val} mg/dL, how does my overall Non-HDL / Triglyceride-to-HDL ratio look?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Favorable LDL (<115–130)',
        explain: `${val} mg/dL sits in a favorable general range (individual targets vary if diabetic or with heart history).`,
        foodLifestyle: 'Keep active movement and heart-friendly home cooking.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'tvs_et_mm',
    label: 'TVS Endometrial Thickness (Uterine Lining)',
    plainMeaning: 'Uterine inner lining measurement on ultrasound',
    unit: 'mm',
    step: '0.1',
    placeholder: 'e.g. 5.5 (from USG report)',
    scaleMin: 1,
    scaleMax: 18,
    evaluate(val, phase) {
      const isPostMeno = phase === 'menopause' || phase === 'post_menopause' || phase === 'senior';
      if (isPostMeno) {
        if (val > 4.0) {
          return {
            status: 'discuss_soon',
            badge: 'Post-Menopause Review Needed (>4 mm)',
            explain: `After menopause, the uterine lining normally stays thin (typically ≤4 mm, especially if investigating post-menopausal bleeding). A reading of ${val} mm is called endometrial thickening, 75–90% of PMB cases turn out benign (polyps, simple hyperplasia), yet prompt Gynecologist evaluation is essential to rule out malignancy.`,
            foodLifestyle: 'Do NOT panic, bring your exact scan film & report promptly to your Gynecologist to see if hysteroscopy or gentle endometrial sampling is indicated.',
            doctorQuestion: `My post-menopausal TVS ultrasound notes an endometrial thickness of ${val} mm. Should we evaluate for a benign polyp/hyperplasia or perform an endometrial biopsy?`
          };
        }
        return {
          status: 'within_range',
          badge: 'Thin Post-Menopausal Lining (≤4 mm)',
          explain: `${val} mm is within the typical thin post-menopausal reference (≤4 mm). Note: if you ever experience recurrent spotting, always still follow up with your Gynecologist.`,
          foodLifestyle: 'Keep all ultrasound copies organized chronologically in one folder.',
          doctorQuestion: null
        };
      }
      // Pre-menopausal / Perimenopausal context
      if (val > 16) {
        return {
          status: 'attention',
          badge: 'Thickened Pre-Menopausal Lining (>16 mm)',
          explain: `Before menopause, lining thickness changes naturally across the month (3–5 mm right after period, up to 12–16 mm before next period). At ${val} mm, your Gynecologist will correlate this with your exact cycle day and bleeding pattern.`,
          foodLifestyle: 'Note the exact Day 1 of your last menstrual period when showing this scan to your Gynecologist.',
          doctorQuestion: `My TVS shows ${val} mm endometrial thickness on Day __ of my cycle. Should we repeat the scan right after my next period (Day 5–7)?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Cycle-Dependent Pre-Menopausal Range',
        explain: `${val} mm falls within the normal cycling range (4–16 mm) prior to menopause; interpretation always depends on which day of your cycle the scan was done.`,
        foodLifestyle: 'Always jot down your Last Menstrual Period (LMP) date on ultrasound reports.',
        doctorQuestion: null
      };
    }
  },
  {
    key: 'dexa_tscore',
    label: 'DEXA Bone Density T-Score (Spine / Hip)',
    plainMeaning: 'Hip & lumbar spine bone mineral density score',
    unit: 'SD',
    step: '0.1',
    placeholder: 'e.g. -1.8',
    scaleMin: -4.0,
    scaleMax: 1.5,
    evaluate(val) {
      if (val <= -2.5) {
        return {
          status: 'discuss_soon',
          badge: 'Osteoporosis Threshold (≤ -2.5)',
          explain: `A T-score of ${val} falls in the WHO Osteoporosis category, meaning bones are porous and need structured medical + fall-prevention protection before any slip occurs.`,
          foodLifestyle: 'Ensure good indoor lighting, non-slip bathroom mats, supervised resistance balance work, and adequate protein + calcium + Vit D.',
          doctorQuestion: `My DEXA T-score is ${val}. What bone-strengthening therapy, Vitamin D/Calcium balance, and safe exercises should I start?`
        };
      }
      if (val < -1.0) {
        return {
          status: 'attention',
          badge: 'Osteopenia / Early Bone Thinning (-1.0 to -2.4)',
          explain: `A T-score of ${val} signals Osteopenia (early bone mineral loss, affecting ~42% of post-menopausal Indian women), the ideal window to halt progression before osteoporosis!`,
          foodLifestyle: 'Combine weight-bearing brisk walks + light strength training + ragi/curd/paneer/sesame + sufficient Vitamin D (≥30 ng/mL).',
          doctorQuestion: `My DEXA shows Osteopenia (T-score ${val}). How can we protect my bone density and when should I repeat my DEXA scan?`
        };
      }
      return {
        status: 'within_range',
        badge: 'Normal Bone Density (≥ -1.0)',
        explain: `T-score of ${val} reflects preserved bone mineral density.`,
        foodLifestyle: 'Keep strength-bearing exercise and Vitamin D/calcium nutrition steady.',
        doctorQuestion: null
      };
    }
  }
];

export function analyzeReportValues(valuesObj, phase = 'pre_menopausal') {
  const results = [];
  const doctorQuestions = [];

  for (const spec of BIOMARKERS_SPEC) {
    const raw = valuesObj ? valuesObj[spec.key] : undefined;
    if (raw === undefined || raw === null || raw === '') continue;
    const num = Number(raw);
    if (Number.isNaN(num)) continue;

    const evalOut = spec.evaluate(num, phase);
    const pct = Math.max(
      4,
      Math.min(96, Math.round(((num - spec.scaleMin) / (spec.scaleMax - spec.scaleMin)) * 100))
    );

    results.push({
      ...spec,
      value: num,
      pinPct: pct,
      ...evalOut
    });

    if (evalOut.doctorQuestion) {
      doctorQuestions.push(evalOut.doctorQuestion);
    }
  }

  // Educational HOMA-IR calculation when both Fasting Glucose & Fasting Insulin exist
  let homaIr = null;
  if (valuesObj?.fasting_glucose && valuesObj?.fasting_insulin) {
    const fg = Number(valuesObj.fasting_glucose);
    const fi = Number(valuesObj.fasting_insulin);
    if (fg > 0 && fi > 0) {
      const score = +((fg * fi) / 405).toFixed(2);
      homaIr = {
        score,
        note:
          score >= 2.5
            ? `Educational HOMA-IR Index is ${score} (≥2.5 suggests underlying insulin resistance worth discussing alongside PCOS/perimenopause nutrition).`
            : `Educational HOMA-IR Index is ${score} (<2.0–2.5 reflects favorable fasting glucose-insulin balance).`
      };
      if (score >= 2.5) {
        doctorQuestions.push(
          `Based on my Fasting Glucose (${fg}) and Fasting Insulin (${fi}), my HOMA-IR calculates to ${score}. What metabolic steps do you recommend?`
        );
      }
    }
  }

  return {
    results,
    homaIr,
    doctorQuestions,
    flaggedCount: results.filter((r) => r.status !== 'within_range').length
  };
}

// Smart Multi-Column OCR & Conversational Parser for Indian Pathology Reports (CBC, Thyroid, Sugar, Vitamins, USG, DEXA)
export function parseLabReportText(rawText) {
  let text = String(rawText || '').slice(0, 12000).replace(/\r\n?/g, '\n');
  // Normalize Indian & Western thousands commas inside digits (e.g. 1,50,000 -> 150000; 70,000 -> 70000)
  text = text.replace(/(\d),(?=\d{2,3}\b)/g, '$1').replace(/(\d),(?=\d{3}\b)/g, '$1');

  const specs = [
    {
      key: 'hemoglobin',
      rx: /(?:ha?emoglobin(?:\s*\(\s*hb\s*\))?|\bhb\b(?!\s*a1c))/gi,
      min: 3.0,
      max: 23.0
    },
    {
      key: 'platelet_count',
      rx: /(?:platelet\s*count|platelets?(?:\s*\(\s*plt\s*\))?|\bplt\s*count\b)/gi,
      min: 5000,
      max: 1500000,
      allowLakhs: true
    },
    {
      key: 'mcv',
      rx: /(?:mean\s*corpuscular\s*volume(?:\s*\(\s*mcv\s*\))?|\bmcv\b)/gi,
      min: 45,
      max: 135
    },
    {
      key: 'pcv',
      rx: /(?:packed\s*cell\s*volume(?:\s*\(\s*pcv\s*\))?|\bpcv\b|ha?ematocrit(?:\s*\(\s*hct\s*\))?)/gi,
      min: 15,
      max: 65
    },
    {
      key: 'wbc_total',
      rx: /(?:total\s*(?:wbc|leucocyte|leukocyte)\s*count|\btlc\b|\bwbc\s*count\b)/gi,
      min: 800,
      max: 80000
    },
    {
      key: 'rdw',
      rx: /(?:\brdw(?:\s*[\-\s]*(?:cv|sd))?\b|red\s*cell\s*distribution\s*width)/gi,
      min: 8.0,
      max: 32.0
    },
    {
      key: 'rbc_count',
      rx: /(?:total\s*rbc\s*count|\brbc\s*count\b)/gi,
      min: 1.5,
      max: 8.5
    },
    {
      key: 'ferritin',
      rx: /(?:serum\s*fer+itin|fer+itin)/gi,
      min: 0.5,
      max: 2500
    },
    {
      key: 'tsh',
      rx: /(?:\btsh\b|thyroid\s*stimulating\s*hormone)/gi,
      min: 0.005,
      max: 150
    },
    {
      key: 'hba1c',
      rx: /(?:hba1c|glycosylated\s*ha?emoglobin|glycated\s*ha?emoglobin)/gi,
      min: 3.5,
      max: 20.0
    },
    {
      key: 'fasting_glucose',
      rx: /(?:fasting\s*(?:blood|plasma)?\s*(?:sugar|glucose)|glucose\s*[\(\-]?\s*fasting|\bfbs\b)/gi,
      min: 40,
      max: 600
    },
    {
      key: 'fasting_insulin',
      rx: /(?:fasting\s*(?:serum\s*)?insulin|insulin\s*\(?\s*fasting\s*\)?)/gi,
      min: 0.5,
      max: 200
    },
    {
      key: 'vit_d',
      rx: /(?:25[\s\-]*(?:oh|hydroxy)\s*vit(?:amin)?\s*d(?:3)?|vitamin\s*d(?:3)?|\bvit\.?\s*d(?:3)?\b)/gi,
      min: 2.0,
      max: 250
    },
    {
      key: 'vit_b12',
      rx: /(?:serum\s*vit(?:amin)?\s*b[\s\-]*12|vitamin\s*b[\s\-]*12|\bvit\.?\s*b[\s\-]*12\b|\bb[\s\-]*12\b)/gi,
      min: 40,
      max: 3000
    },
    {
      key: 'ldl',
      rx: /(?:\bldl\b(?:\s*[\-\s]*cholesterol)?|low\s*density\s*lipoprotein)/gi,
      min: 20,
      max: 400
    },
    {
      key: 'tvs_et_mm',
      rx: /(?:endometrial\s*thickness|\bet\b\s*thickness|endometrium(?:\s*measures|\s*thickness)?)/gi,
      min: 0.5,
      max: 40
    },
    {
      key: 'dexa_tscore',
      rx: /(?:dexa\s*t[\s\-]*score|\bt[\s\-]*score\b)/gi,
      min: -6.5,
      max: 4.0
    }
  ];

  const extracted = {};

  for (const sp of specs) {
    sp.rx.lastIndex = 0;
    let m;
    while ((m = sp.rx.exec(text)) !== null) {
      const after = text.slice(m.index + m[0].length);
      const linesAfter = after.split('\n');
      let seg = (linesAfter[0] || '').split(/[;|,]/)[0].slice(0, 80);

      // Strip known non-result digit tokens inside aliases (like 25-OH, D3, B12, A1c)
      let cleanSeg = seg.replace(/\b(?:25[\s\-]*(?:oh|hydroxy)|d3|d2|b12|a1c|hb1c|1,25)\b/gi, ' ');

      // If current line had only label/sub-label and zero digits (e.g. "MCV\nCalculated 87.75"),
      // peek 1 line down ONLY if the next line does not repeat the same marker or start another test row
      if (!/\d/.test(cleanSeg) && linesAfter.length > 1) {
        const nextLine = (linesAfter[1] || '').trim().slice(0, 80);
        sp.rx.lastIndex = 0;
        const repeatsMarker = sp.rx.test(nextLine);
        sp.rx.lastIndex = m.index + m[0].length;
        const looksLikeSubRow = /^(?:calculated|result|observed|value|[:\-]|\d)/i.test(nextLine);
        if (!repeatsMarker && looksLikeSubRow) {
          cleanSeg = nextLine.split(/[;|,]/)[0];
        }
      }

      // Remove threshold comparisons like "< 12.0" or "> 4.5" so we only capture measured values
      const measuredSeg = cleanSeg.replace(/[<>≤≥]\s*-?\d+(?:\.\d+)?/g, ' ');
      const numMatch = measuredSeg.match(/(-?\d+(?:\.\d+)?)/);
      if (numMatch) {
        let num = Number(numMatch[1]);
        if (sp.allowLakhs && num > 0 && num < 15 && /lakh|lac/i.test(cleanSeg)) {
          num = Math.round(num * 100000);
        }
        if (Number.isFinite(num) && num >= sp.min && num <= sp.max) {
          extracted[sp.key] = num;
          break;
        }
      }
    }
  }

  return extracted;
}

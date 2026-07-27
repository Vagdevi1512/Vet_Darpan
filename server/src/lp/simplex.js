/**
 * Generic Big-M Simplex LP solver.
 * minimize c^T x  subject to  rows of (coeffs . x) {<=, >=, =} rhs,  x >= 0
 *
 * Used by both CostOptimizerStrategy (minimize cost) and the feasibility
 * check inside QuantityOptimizerStrategy (binary search on coverage days).
 */

const BIG_M = 1e7;
const EPS = 1e-7;

function solveLP(numVars, objective, constraints) {
  // Normalize rows so rhs >= 0 (flip row + inequality direction otherwise).
  const rows = constraints.map((row) => {
    let { coeffs, type, rhs } = row;
    coeffs = coeffs.slice();
    if (rhs < 0) {
      coeffs = coeffs.map((v) => -v);
      rhs = -rhs;
      if (type === '<=') type = '>=';
      else if (type === '>=') type = '<=';
    }
    return { coeffs, type, rhs };
  });

  const m = rows.length;
  let extraCount = 0;
  rows.forEach((r) => {
    if (r.type === '<=') extraCount += 1; // slack
    else if (r.type === '>=') extraCount += 2; // surplus + artificial
    else extraCount += 1; // artificial
  });

  const totalCols = numVars + extraCount;
  const tableau = [];
  const basis = [];
  let col = numVars;
  const artificialCols = [];

  for (let i = 0; i < m; i++) {
    const row = new Array(totalCols + 1).fill(0);
    for (let j = 0; j < numVars; j++) row[j] = rows[i].coeffs[j];

    if (rows[i].type === '<=') {
      row[col] = 1; // slack
      basis.push(col);
      col += 1;
    } else if (rows[i].type === '>=') {
      row[col] = -1; // surplus
      const surplusCol = col;
      col += 1;
      row[col] = 1; // artificial
      basis.push(col);
      artificialCols.push(col);
      col += 1;
      void surplusCol;
    } else {
      row[col] = 1; // artificial
      basis.push(col);
      artificialCols.push(col);
      col += 1;
    }
    row[totalCols] = rows[i].rhs;
    tableau.push(row);
  }

  const cost = new Array(totalCols).fill(0);
  for (let j = 0; j < numVars; j++) cost[j] = objective[j];
  for (const ac of artificialCols) cost[ac] = BIG_M;

  // z-row = cost - sum over basic rows of (cost[basis] * row), i.e. reduced costs.
  const zRow = new Array(totalCols + 1).fill(0);
  for (let j = 0; j < totalCols; j++) zRow[j] = cost[j];
  for (let i = 0; i < m; i++) {
    const cB = cost[basis[i]];
    if (cB === 0) continue;
    for (let j = 0; j <= totalCols; j++) {
      zRow[j] -= cB * tableau[i][j];
    }
  }

  let iter = 0;
  const MAX_ITER = 500;
  while (iter++ < MAX_ITER) {
    // Entering variable: most negative reduced cost.
    let enter = -1;
    let best = -EPS;
    for (let j = 0; j < totalCols; j++) {
      if (zRow[j] < best) {
        best = zRow[j];
        enter = j;
      }
    }
    if (enter === -1) break; // optimal

    // Ratio test.
    let leave = -1;
    let bestRatio = Infinity;
    for (let i = 0; i < m; i++) {
      if (tableau[i][enter] > EPS) {
        const ratio = tableau[i][totalCols] / tableau[i][enter];
        if (ratio < bestRatio - EPS) {
          bestRatio = ratio;
          leave = i;
        }
      }
    }
    if (leave === -1) {
      return { status: 'UNBOUNDED', x: null, objective: null };
    }

    // Pivot.
    const pivot = tableau[leave][enter];
    for (let j = 0; j <= totalCols; j++) tableau[leave][j] /= pivot;
    for (let i = 0; i < m; i++) {
      if (i === leave) continue;
      const factor = tableau[i][enter];
      if (Math.abs(factor) < EPS) continue;
      for (let j = 0; j <= totalCols; j++) {
        tableau[i][j] -= factor * tableau[leave][j];
      }
    }
    const factorZ = zRow[enter];
    for (let j = 0; j <= totalCols; j++) {
      zRow[j] -= factorZ * tableau[leave][j];
    }
    basis[leave] = enter;
  }

  // Infeasible if any artificial variable remains basic with positive value.
  for (let i = 0; i < m; i++) {
    if (artificialCols.includes(basis[i]) && tableau[i][totalCols] > 1e-4) {
      return { status: 'INFEASIBLE', x: null, objective: null };
    }
  }

  const x = new Array(numVars).fill(0);
  for (let i = 0; i < m; i++) {
    if (basis[i] < numVars) x[basis[i]] = tableau[i][totalCols];
  }

  let objVal = 0;
  for (let j = 0; j < numVars; j++) objVal += objective[j] * x[j];

  return { status: 'OPTIMAL', x, objective: objVal };
}

module.exports = { solveLP };

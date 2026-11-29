import React, { useMemo, useState } from 'react';
import { Calculator, Delete, RotateCcw } from 'lucide-react';

function evaluateExpression(source, degrees) {
  const input = source.replace(/π/g, 'pi').replace(/\s+/g, '');
  let index = 0;
  const peek = () => input[index];
  const consume = (char) => {
    if (input[index] === char) { index += 1; return true; }
    return false;
  };
  const number = () => {
    const start = index;
    while (index < input.length && /[0-9.]/.test(peek() || '')) index += 1;
    if (start === index) throw new Error('Number expected');
    const value = Number(input.slice(start, index));
    if (!Number.isFinite(value)) throw new Error('Invalid number');
    return value;
  };
  const identifier = () => {
    const start = index;
    while (index < input.length && /[a-z]/i.test(peek() || '')) index += 1;
    return input.slice(start, index).toLowerCase();
  };
  const expression = () => {
    let value = term();
    while (true) {
      if (consume('+')) value += term();
      else if (consume('-')) value -= term();
      else break;
    }
    return value;
  };
  const primary = () => {
    if (consume('+')) return primary();
    if (consume('-')) return -primary();
    if (consume('(')) {
      const value = expression();
      if (!consume(')')) throw new Error('Missing )');
      return value;
    }
    if (/[0-9.]/.test(peek() || '')) return number();
    if (/[a-z]/i.test(peek() || '')) {
      const name = identifier();
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      if (!consume('(')) throw new Error('Use function(value)');
      const value = expression();
      if (!consume(')')) throw new Error('Missing )');
      const angle = degrees ? value * Math.PI / 180 : value;
      const funcs = {
        sin: () => Math.sin(angle), cos: () => Math.cos(angle), tan: () => Math.tan(angle),
        sqrt: () => Math.sqrt(value), log: () => Math.log10(value), ln: () => Math.log(value),
        abs: () => Math.abs(value)
      };
      if (!funcs[name]) throw new Error('Unknown function');
      return funcs[name]();
    }
    throw new Error('Incomplete expression');
  };
  const power = () => {
    let value = primary();
    if (consume('^')) value = Math.pow(value, power());
    return value;
  };
  const term = () => {
    let value = power();
    while (true) {
      if (consume('*')) value *= power();
      else if (consume('/')) value /= power();
      else break;
    }
    return value;
  };
  if (!input) return 0;
  const result = expression();
  if (index !== input.length) throw new Error('Check expression');
  if (!Number.isFinite(result)) throw new Error('Math error');
  return result;
}

const KEYS = [
  ['sin(', 'cos(', 'tan(', 'sqrt('],
  ['log(', 'ln(', 'abs(', '^'],
  ['π', 'e', '(', ')'],
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '−'],
  ['0', '.', '⌫', '+']
];

export default function ScientificCalculator() {
  const [expression, setExpression] = useState('');
  const [degrees, setDegrees] = useState(true);
  const [error, setError] = useState('');
  const normalized = expression.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-');
  const result = useMemo(() => {
    if (!expression) return '';
    try {
      return String(Number(evaluateExpression(normalized, degrees).toPrecision(12)));
    } catch {
      return '';
    }
  }, [expression, normalized, degrees]);
  const append = (key) => {
    setError('');
    if (key === '⌫') setExpression((value) => value.slice(0, -1));
    else setExpression((value) => value + key);
  };
  const calculate = () => {
    try {
      const value = evaluateExpression(normalized, degrees);
      setExpression(String(Number(value.toPrecision(12))));
      setError('');
    } catch (err) {
      setError(err.message || 'Invalid expression');
    }
  };

  return (
    <section className="card scientific-calculator" aria-label="Scientific calculator">
      <div className="flex-between gap-sm mb-md">
        <h3 className="card-title flex gap-sm" style={{ alignItems: 'center', margin: 0 }}>
          <Calculator size={17} /> Scientific Calculator
        </h3>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDegrees((value) => !value)}>
          {degrees ? 'DEG' : 'RAD'}
        </button>
      </div>
      <div className="calculator-display" aria-live="polite">
        <div className="text-xs text-muted" style={{ minHeight: 18 }}>{expression || 'Enter an expression'}</div>
        <div className="calculator-result">{result || '0'}</div>
      </div>
      {error && <p className="text-xs" style={{ color: 'var(--danger)', margin: '8px 0' }}>{error}</p>}
      <div className="calculator-keys">
        {KEYS.flat().map((key) => (
          <button key={key} type="button" className="btn btn-secondary btn-sm" onClick={() => append(key)}>
            {key === '⌫' ? <Delete size={15} /> : key}
          </button>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setExpression(''); setError(''); }}>
          <RotateCcw size={15} /> Clear
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={calculate}>=</button>
      </div>
    </section>
  );
}

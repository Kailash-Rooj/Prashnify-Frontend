import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { AlertTriangle, CheckCircle2, FileSpreadsheet, Upload, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  generateBrokenSampleRows,
  generateDnaReplication50SampleRows,
  parseCsvText,
  REQUIRED_UPLOAD_COLUMNS,
  validateQuestionRows
} from '../../utils/uploadValidator';

export default function AdminUploadPage() {
  const navigate = useNavigate();
  const { questions, setQuestions, setPracticeSets, logAdminAction } = useApp();

  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);
  const [createSetToo, setCreateSetToo] = useState(true);
  const [publishedMsg, setPublishedMsg] = useState('');

  const runValidation = (name, headers, records, checkAgainstExisting = true) => {
    setFileName(name);
    setPublishedMsg('');
    const existingIds = checkAgainstExisting ? questions.map((q) => q.id) : [];
    const validation = validateQuestionRows(headers, records, existingIds);
    setResult(validation);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.toLowerCase().endsWith('.csv')) {
      const text = await file.text();
      const { headers, records } = parseCsvText(text);
      runValidation(file.name, headers, records, true);
    } else {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });
      const headers = (rows[0] || []).map((h) => String(h).trim());
      const records = rows.slice(1).filter((r) => r.some((c) => String(c).trim() !== '')).map((r) => {
        const obj = {};
        headers.forEach((h, idx) => { obj[h] = r[idx] !== undefined ? String(r[idx]) : ''; });
        return obj;
      });
      runValidation(file.name, headers, records, true);
    }
  };

  const handleLoadDna50Sample = () => {
    const { headers, records } = generateDnaReplication50SampleRows();
    // Validate against clean IDs so the built-in 50-question sample demonstrates 0 errors & 0 warnings
    runValidation('DNA_Replication_GAT-B_Practice_Set_50Q.xlsx', headers, records, false);
  };

  const handleLoadBrokenSample = () => {
    const { headers, records } = generateBrokenSampleRows();
    runValidation('Broken_Sample_With_Errors.csv', headers, records, true);
  };

  const handlePublish = () => {
    if (!result || result.errors.length > 0 || result.validQuestions.length === 0) return;
    const existingSet = new Set(questions.map((q) => q.id));
    const uniqueNew = result.validQuestions.filter((q) => !existingSet.has(q.id));
    if (uniqueNew.length > 0) {
      setQuestions((prev) => [...uniqueNew, ...prev]);
    }

    if (createSetToo) {
      const topic = result.validQuestions[0].topic;
      const exam = result.validQuestions[0].exam;
      const newSet = {
        id: `ps-upload-${Date.now().toString().slice(-4)}`,
        title: `${topic} — ${exam} Uploaded Practice Set`,
        exam,
        topic,
        subject: result.validQuestions[0].subject,
        questionCount: result.validQuestions.length,
        difficultyMix: {
          Easy: result.validQuestions.filter((q) => q.difficulty === 'Easy').length,
          Moderate: result.validQuestions.filter((q) => q.difficulty === 'Moderate').length,
          Difficult: result.validQuestions.filter((q) => q.difficulty === 'Difficult').length
        },
        estimatedMinutes: Math.max(15, result.validQuestions.length),
        completedCount: 0,
        description: `Published from ${fileName} (${result.validQuestions.length} verified questions).`
      };
      setPracticeSets((prev) => [newSet, ...prev]);
    }

    logAdminAction('Content Manager', `Published ${result.validQuestions.length} questions from ${fileName}`);
    setPublishedMsg(`Published ${result.validQuestions.length} validated questions${createSetToo ? ' and created a Practice Set' : ''}!`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Upload Questions (Excel / CSV)</h1>
          <p className="page-description">Validate every row against Prashnify's exact 18-column schema before publishing to the Question Bank or Practice Sets.</p>
        </div>
      </div>

      {/* Upload Dropzone & Sample Buttons */}
      <div className="card mb-lg">
        <div className="flex-between flex-wrap gap-md mb-md">
          <div>
            <h2 className="card-title">Select CSV or Excel (.xlsx) File</h2>
            <p className="text-xs text-muted mt-sm">
              Required 18 columns: {REQUIRED_UPLOAD_COLUMNS.join(', ')}
            </p>
          </div>
          <div className="flex gap-sm flex-wrap">
            <button type="button" className="btn btn-primary btn-sm" onClick={handleLoadDna50Sample}>
              <FileSpreadsheet size={15} /> Load Sample: DNA Replication GAT-B (50 Qs)
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLoadBrokenSample}>
              Test Error Checker (Broken Sample)
            </button>
          </div>
        </div>

        <label
          className="empty-state"
          style={{ cursor: 'pointer', padding: '32px 20px' }}
        >
          <div className="empty-state-icon"><Upload size={22} /></div>
          <div className="font-semibold">Click to choose a .csv or .xlsx file</div>
          <div className="text-xs text-muted">Blocks missing columns, duplicate IDs, bad answer letters, empty options, and invalid marks.</div>
          <input type="file" accept=".csv,.xlsx,.xls" style={{ display: 'none' }} onChange={handleFileChange} />
        </label>
      </div>

      {publishedMsg && (
        <div className="alert alert-success mb-lg flex-between flex-wrap gap-sm">
          <span className="flex gap-sm" style={{ alignItems: 'center' }}><CheckCircle2 size={18} /> {publishedMsg}</span>
          <div className="flex gap-sm">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/questions')}>Open Question Bank</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/admin/practice-sets')}>Open Practice Sets</button>
          </div>
        </div>
      )}

      {result && (
        <div className="card">
          <div className="flex-between flex-wrap gap-md mb-lg">
            <div>
              <h2 className="card-title">Validation Report — {fileName}</h2>
              <div className="flex gap-sm flex-wrap mt-sm">
                <span className="badge badge-success">{result.validQuestions.length} Valid Rows</span>
                <span className={`badge ${result.errors.length > 0 ? 'badge-danger' : 'badge-success'}`}>{result.errors.length} Blocking Errors</span>
                <span className={`badge ${result.warnings.length > 0 ? 'badge-warning' : 'badge-success'}`}>{result.warnings.length} Warnings</span>
              </div>
            </div>

            {result.errors.length === 0 && result.validQuestions.length > 0 && (
              <div className="flex gap-md flex-wrap" style={{ alignItems: 'center' }}>
                <label className="flex gap-sm text-sm" style={{ alignItems: 'center' }}>
                  <input type="checkbox" checked={createSetToo} onChange={(e) => setCreateSetToo(e.target.checked)} />
                  Also create Practice Set
                </label>
                <button type="button" className="btn btn-primary" onClick={handlePublish}>
                  Publish {result.validQuestions.length} Questions
                </button>
              </div>
            )}
          </div>

          {result.errors.length > 0 && (
            <div className="mb-lg">
              <h3 className="text-danger mb-sm flex gap-sm" style={{ fontSize: 15, alignItems: 'center' }}><XCircle size={16} /> Blocking Errors (Fix Before Publishing)</h3>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Row #</th>
                      <th>Column</th>
                      <th>Error Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.errors.map((err, idx) => (
                      <tr key={idx}>
                        <td className="font-bold text-danger">Row {err.row}</td>
                        <td className="font-semibold">{err.field}</td>
                        <td className="text-sm">{err.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className="mb-lg">
              <h3 className="text-warning mb-sm flex gap-sm" style={{ fontSize: 15, alignItems: 'center' }}><AlertTriangle size={16} /> Warnings</h3>
              <div className="flex" style={{ flexDirection: 'column', gap: 8 }}>
                {result.warnings.map((w, idx) => (
                  <div key={idx} className="alert alert-warning text-sm">
                    <strong>Row {w.row} ({w.field}):</strong> {w.message}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.validQuestions.length > 0 && (
            <div>
              <h3 style={{ fontSize: 15 }} className="mb-sm">Preview (First 10 Validated Rows)</h3>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Question ID</th>
                      <th>Topic</th>
                      <th>Type</th>
                      <th>Difficulty</th>
                      <th>Question</th>
                      <th>Answer</th>
                      <th>Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.validQuestions.slice(0, 10).map((q) => (
                      <tr key={q.id}>
                        <td className="font-semibold text-xs">{q.id}</td>
                        <td className="text-xs">{q.topic}</td>
                        <td><span className="badge badge-info">{q.questionType}</span></td>
                        <td className="text-xs">{q.difficulty}</td>
                        <td className="text-xs" style={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{q.question}</td>
                        <td className="font-bold text-success text-xs">{q.correctAnswer}</td>
                        <td className="text-xs">+{q.marks} / -{q.negativeMarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

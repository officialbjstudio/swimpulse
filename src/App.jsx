import React, { useEffect, useState, useMemo } from 'react';
import {
  getAthletes, createAthlete, bulkCreateAthletes, updateAthlete, deleteAthlete, deleteAllAthletes, uploadAthletePhoto,
  getTrainingLogs, createTrainingLog, updateTrainingLog, deleteTrainingLog,
  getTestResults, createTestResult, bulkCreateTestResults, updateTestResult, deleteTestResult,
  getTestCategories, createTestCategory, updateTestCategory, deleteTestCategory,
  getTestEvents, createTestEvent, updateTestEvent, deleteTestEvent,
  getClassifications, createClassification, updateClassification, deleteClassification,
  getComparisons, createComparison, updateComparison, deleteComparison,
  getAnnualProbabilities, bulkCreateAnnualProbabilities, deleteAnnualProbability, deleteAnnualProbabilitiesByYear
} from './api';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import DashboardLayout from './components/DashboardLayout';
import DashboardTab from './components/DashboardTab';
import ProgressTab from './components/progress/ProgressTab';
import AthletesTab from './components/AthletesTab';
import ClassificationsTab from './components/ClassificationsTab';
import TrainingLogsTab from './components/TrainingLogsTab';
import TestResultsTab from './components/TestResultsTab';
import TestCategoriesTab from './components/TestCategoriesTab';
import ComparisonsTab from './components/ComparisonsTab';
import AnnualProbabilityTab from './components/AnnualProbabilityTab';
import StopwatchTab from './components/StopwatchTab';
import TestEventsTab from './components/TestEventsTab';
import StylesTab from './components/StylesTab';
import ProfileTab from './components/ProfileTab';
import GlobalAlert from './components/GlobalAlert';
import ConfirmModal from './components/ConfirmModal';

const MONTHS = ['April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September'];
const TODAY = new Date().toISOString().split('T')[0];

const INITIAL_ATHLETE_FORM = {
  id: null,
  name: '',
  gender: 'Pa',
  classification: 'S14',
  photo_url: '',
  photo_file: null,
  photo_preview: ''
};

export default function App() {
  const [view, setView] = useState(() => {
    return localStorage.getItem('swimpulse_auth') === 'true' ? 'dashboard' : 'landing';
  });
  const [tab, setTab] = useState(() => {
    return localStorage.getItem('swimpulse_tab') || 'dashboard';
  });

  const [athletes, setAthletes] = useState([]);
  const [classifications, setClassifications] = useState([]);
  const [logs, setLogs] = useState([]);
  const [tests, setTests] = useState([]);
  const [testCategories, setTestCategories] = useState([]);
  const [testEvents, setTestEvents] = useState([]);
  const [comparisons, setComparisons] = useState([]);
  const [annualProbabilities, setAnnualProbabilities] = useState([]);
  const [selectedAthleteId, setSelectedAthleteId] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // State Global Alert
  const [alert, setAlert] = useState(null);
  const showAlert = (type, message, title) => {
    setAlert({ type, message, title });
  };

  // State Modal Konfirmasi Universal
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmText: 'Ya, Hapus',
    variant: 'danger',
    onConfirm: null
  });
  const [confirmLoading, setConfirmLoading] = useState(false);

  const openConfirm = ({ title, message, confirmText = 'Ya, Hapus', variant = 'danger', onConfirm }) => {
    setConfirmState({ open: true, title, message, confirmText, variant, onConfirm });
  };

  const closeConfirm = () => {
    if (confirmLoading) return;
    setConfirmState((prev) => ({ ...prev, open: false, onConfirm: null }));
  };

  const executeConfirm = async () => {
    if (!confirmState.onConfirm) return;
    setConfirmLoading(true);
    try {
      await confirmState.onConfirm();
    } finally {
      setConfirmLoading(false);
      setConfirmState((prev) => ({ ...prev, open: false, onConfirm: null }));
    }
  };

  const [athleteForm, setAthleteForm] = useState(INITIAL_ATHLETE_FORM);
  const [logForm, setLogForm] = useState({
    id: null,
    athlete_id: '',
    log_date: TODAY,
    month_name: 'September',
    distance_meters: '',
    notes: ''
  });
  const [testForm, setTestForm] = useState({
    id: null,
    athlete_id: '',
    test_category: 'periodik',
    test_date: TODAY,
    test_type: 'TES4',
    event_name: '150 Fr',
    time_display: '01:45.00',
    time_seconds: ''
  });

  const handleSetTab = (nextTab) => {
    setTab(nextTab);
    localStorage.setItem('swimpulse_tab', nextTab);
  };

  const handleLoginSuccess = () => {
    localStorage.setItem('swimpulse_auth', 'true');
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('swimpulse_auth');
    localStorage.removeItem('swimpulse_tab');
    setTab('dashboard');
    setView('landing');
  };

  const loadAll = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [aData, lData, tData, eData, catData, cData, compData, annualData] = await Promise.all([
        getAthletes(),
        getTrainingLogs(),
        getTestResults(),
        getTestEvents(),
        getTestCategories().catch(() => []),
        getClassifications(),
        getComparisons(),
        getAnnualProbabilities()
      ]);
      setAthletes(aData || []);
      setLogs(lData || []);
      setTests(tData || []);
      setTestEvents(eData || []);
      setTestCategories(catData || []);
      setClassifications(cData || []);
      setComparisons(compData || []);
      setAnnualProbabilities(annualData || []);
      if (aData?.length && !selectedAthleteId) {
        setSelectedAthleteId(aData[0].id);
        setLogForm((f) => ({ ...f, athlete_id: aData[0].id }));
        setTestForm((f) => ({ ...f, athlete_id: aData[0].id }));
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat data. Periksa koneksi internet Anda lalu coba lagi.');
      showAlert('error', err.message || 'Gagal memuat data. Periksa koneksi internet Anda.', 'Gagal Memuat');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const getAthleteName = (id) => {
    return athletes.find((a) => String(a.id) === String(id))?.name || 'Atlet';
  };

  const teamMonthlyData = useMemo(() => (
    MONTHS.map((m) => ({
      month: m,
      total: logs
        .filter((l) => l.month_name === m)
        .reduce((sum, l) => sum + (Number(l.distance_meters) || 0), 0)
    }))
  ), [logs]);

  const totalVolume = logs.reduce((s, l) => s + (Number(l.distance_meters) || 0), 0);

  const handleSaveAthlete = async (e) => {
    e.preventDefault();
    if (!athleteForm.name.trim()) {
      showAlert('warning', '**Nama atlet** wajib diisi terlebih dahulu.', 'Data Belum Lengkap');
      return;
    }
    try {
      const name = athleteForm.name.trim();
      let photoUrl = athleteForm.photo_url || null;

      if (athleteForm.photo_file) {
        photoUrl = await uploadAthletePhoto(athleteForm.photo_file);
      }

      const payload = {
        name,
        gender: athleteForm.gender,
        classification: athleteForm.classification,
        photo_url: photoUrl
      };

      if (athleteForm.id) {
        await updateAthlete(athleteForm.id, payload);
        showAlert('success', `Profil **${name}** (${athleteForm.classification}) berhasil diperbarui.`, 'Atlet Diperbarui');
      } else {
        await createAthlete(payload);
        showAlert('success', `**${name}** (${athleteForm.classification}) berhasil ditambahkan ke daftar atlet.`, 'Atlet Ditambahkan');
      }

      setAthleteForm(INITIAL_ATHLETE_FORM);
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Menyimpan Atlet');
    }
  };

  const handleBulkImportAthletes = async (rows) => {
    try {
      await bulkCreateAthletes(rows);
      showAlert(
        'success',
        `**${rows.length} atlet** berhasil diimport ke daftar atlet.`,
        'Import Berhasil'
      );
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Import Atlet');
    }
  };

  const handleDeleteAthlete = (id) => {
    const name = getAthleteName(id);
    openConfirm({
      title: 'Hapus Atlet?',
      message: `Data "${name}" beserta semua log latihan & hasil tesnya akan dihapus permanen.`,
      onConfirm: async () => {
        try {
          await deleteAthlete(id);
          showAlert('success', `Data **${name}** beserta seluruh riwayatnya telah dihapus.`, 'Atlet Dihapus');
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus Atlet');
        }
      }
    });
  };

  const handleDeleteAllAthletes = () => {
    if (athletes.length === 0) return;
    openConfirm({
      title: 'Hapus Semua Atlet?',
      message: `Seluruh **${athletes.length} data atlet** beserta semua log latihan & hasil tesnya akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`,
      confirmText: 'Ya, Hapus Semua',
      onConfirm: async () => {
        try {
          await deleteAllAthletes();
          showAlert('success', `Seluruh **${athletes.length} atlet** telah dihapus.`, 'Semua Atlet Dihapus');
          setSelectedAthleteId('');
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus Semua Atlet');
        }
      }
    });
  };

  // Handler CRUD Kategori Tes
  const handleAddCategory = async (payload) => {
    try {
      await createTestCategory(payload);
      showAlert('success', `Kategori tes **${payload.name}** berhasil ditambahkan.`, 'Kategori Ditambahkan');
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Menambahkan Kategori');
    }
  };

  const handleUpdateCategory = async (id, payload) => {
    try {
      await updateTestCategory(id, payload);
      showAlert('success', `Kategori tes **${payload.name}** berhasil diperbarui.`, 'Kategori Diperbarui');
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Memperbarui Kategori');
    }
  };

  const handleDeleteCategory = (id) => {
    const target = testCategories.find((c) => c.id === id);
    openConfirm({
      title: 'Hapus Kategori Tes?',
      message: `Kategori "${target?.name || 'data ini'}" akan dihapus dari daftar.`,
      onConfirm: async () => {
        try {
          await deleteTestCategory(id);
          showAlert('success', `Kategori **${target?.name || 'Data'}** telah dihapus.`, 'Kategori Dihapus');
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus Kategori');
        }
      }
    });
  };

  // Handler CRUD Klasifikasi Atlet
  const handleAddClassification = async (payload) => {
    try {
      await createClassification(payload);
      showAlert('success', `Klasifikasi **${payload.code}** (${payload.description}) berhasil ditambahkan.`, 'Klasifikasi Ditambahkan');
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Menambahkan Klasifikasi');
    }
  };

  const handleUpdateClassification = async (id, payload) => {
    try {
      await updateClassification(id, payload);
      showAlert('success', `Klasifikasi **${payload.code}** (${payload.description}) berhasil diperbarui.`, 'Klasifikasi Diperbarui');
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Memperbarui Klasifikasi');
    }
  };

  const handleDeleteClassification = (id) => {
    const target = classifications.find((c) => c.id === id);
    openConfirm({
      title: 'Hapus Klasifikasi?',
      message: `Klasifikasi "${target?.code || 'data ini'}" akan dihapus dari daftar.`,
      onConfirm: async () => {
        try {
          await deleteClassification(id);
          showAlert('success', `Klasifikasi **${target?.code || 'Data'}** telah dihapus.`, 'Klasifikasi Dihapus');
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus Klasifikasi');
        }
      }
    });
  };

  // Handler CRUD Komper / Probability
  const handleAddComparison = async (payload) => {
    try {
      await createComparison(payload);
      showAlert(
        'success',
        `Data **${payload.athlete_name}** (${payload.region} • ${payload.time_display}) berhasil ditambahkan.`,
        'Komparasi Ditambahkan'
      );
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Menambahkan Komparasi');
    }
  };

  const handleUpdateComparison = async (id, payload) => {
    try {
      await updateComparison(id, payload);
      showAlert(
        'success',
        `Data **${payload.athlete_name}** (${payload.region} • ${payload.time_display}) berhasil diperbarui.`,
        'Komparasi Diperbarui'
      );
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Memperbarui Komparasi');
    }
  };

  const handleDeleteComparison = (id) => {
    const target = comparisons.find((c) => c.id === id);
    openConfirm({
      title: 'Hapus Data Komparasi?',
      message: `Data "${target?.athlete_name || 'data ini'}" akan dihapus permanen.`,
      onConfirm: async () => {
        try {
          await deleteComparison(id);
          showAlert(
            'success',
            `Data **${target?.athlete_name || 'Data'}** telah dihapus.`,
            'Komparasi Dihapus'
          );
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus Komparasi');
        }
      }
    });
  };

  // Handler Bulk Import & Delete Probability Tahunan
  const handleBulkImportAnnual = async (rows) => {
    try {
      await bulkCreateAnnualProbabilities(rows);
      showAlert(
        'success',
        `**${rows.length} baris data** berhasil diimport ke arsip Probability Tahunan.`,
        'Import Berhasil'
      );
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Import Data');
    }
  };

  const handleDeleteAnnual = (id) => {
    const target = annualProbabilities.find((d) => d.id === id);
    openConfirm({
      title: 'Hapus Data Arsip?',
      message: `Data "${target?.athlete_name || 'ini'}" (${target?.year || ''}) akan dihapus permanen dari Probability Tahunan.`,
      onConfirm: async () => {
        try {
          await deleteAnnualProbability(id);
          showAlert(
            'success',
            `Data **${target?.athlete_name || 'arsip'}** berhasil dihapus.`,
            'Data Dihapus'
          );
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus');
        }
      }
    });
  };

  const handleDeleteAnnualByYear = (year) => {
    const count = annualProbabilities.filter((d) => Number(d.year) === Number(year)).length;
    openConfirm({
      title: `Hapus Semua Data Tahun ${year}?`,
      message: `Sebanyak ${count} data arsip di tahun ${year} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,
      confirmText: `Ya, Hapus ${year}`,
      onConfirm: async () => {
        try {
          await deleteAnnualProbabilitiesByYear(year);
          showAlert(
            'success',
            `Seluruh data arsip tahun **${year}** (${count} data) berhasil dihapus.`,
            'Tahun Dihapus'
          );
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus Data Tahun');
        }
      }
    });
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    if (!logForm.athlete_id || !logForm.distance_meters) {
      showAlert('warning', 'Pilih **atlet** dan isi **jarak latihan** (meter) terlebih dahulu.', 'Data Belum Lengkap');
      return;
    }
    const athleteName = getAthleteName(logForm.athlete_id);
    const meters = Number(logForm.distance_meters);
    const payload = {
      athlete_id: logForm.athlete_id,
      log_date: logForm.log_date,
      month_name: logForm.month_name,
      distance_meters: meters,
      notes: logForm.notes || null
    };

    try {
      if (logForm.id) {
        await updateTrainingLog(logForm.id, payload);
        showAlert(
          'success',
          `Volume **${meters.toLocaleString('id-ID')} m** untuk **${athleteName}** (${logForm.month_name}) berhasil diperbarui.`,
          'Log Latihan Diperbarui'
        );
      } else {
        await createTrainingLog(payload);
        showAlert(
          'success',
          `Volume **${meters.toLocaleString('id-ID')} m** untuk **${athleteName}** (${logForm.month_name}) tercatat.`,
          'Log Latihan Tersimpan'
        );
      }
      setLogForm((prev) => ({ ...prev, id: null, distance_meters: '', notes: '' }));
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, logForm.id ? 'Gagal Memperbarui Log' : 'Gagal Menambah Log');
    }
  };

  const handleDeleteLog = (id) => {
    const target = logs.find((l) => l.id === id);
    openConfirm({
      title: 'Hapus Log Latihan?',
      message: target
        ? `Log ${Number(target.distance_meters).toLocaleString('id-ID')} m milik "${target.athletes?.name || 'atlet'}" akan dihapus permanen.`
        : 'Log latihan ini akan dihapus permanen.',
      onConfirm: async () => {
        try {
          await deleteTrainingLog(id);
          const info = target
            ? `Log **${Number(target.distance_meters).toLocaleString('id-ID')} m** milik **${target.athletes?.name || 'atlet'}** dihapus.`
            : 'Log latihan berhasil dihapus.';
          showAlert('success', info, 'Log Dihapus');
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus Log');
        }
      }
    });
  };

  const parseDisplayToSeconds = (str) => {
    const clean = str.replace(',', '.').replace(':', '.');
    const parts = clean.split('.');
    if (parts.length === 3) {
      return Number(parts[0]) * 60 + Number(parts[1]) + Number(parts[2].padEnd(2, '0').slice(0, 2)) / 100;
    }
    return Number(str) || 0;
  };

  const handleAddTest = async (e) => {
    e.preventDefault();
    if (!testForm.athlete_id || !testForm.time_display) {
      showAlert('warning', 'Pilih **atlet** dan isi **catatan waktu** terlebih dahulu.', 'Data Belum Lengkap');
      return;
    }
    const sec = testForm.time_seconds ? Number(testForm.time_seconds) : parseDisplayToSeconds(testForm.time_display);
    const category = testForm.test_category || 'periodik';
    const foundCat = testCategories.find((c) => c.slug === category);
    const catLabel = foundCat ? foundCat.name : category;
    const athleteName = getAthleteName(testForm.athlete_id);
    const payload = {
      athlete_id: testForm.athlete_id,
      test_category: category,
      test_date: testForm.test_date || null,
      test_type: testForm.test_type,
      event_name: testForm.event_name,
      time_display: testForm.time_display,
      time_seconds: sec
    };

    try {
      if (testForm.id) {
        await updateTestResult(testForm.id, payload);
        showAlert(
          'success',
          `Waktu **${testForm.time_display}** • **${testForm.event_name}** (${catLabel}) untuk **${athleteName}** berhasil diperbarui.`,
          'Hasil Tes Diperbarui'
        );
      } else {
        await createTestResult(payload);
        showAlert(
          'success',
          `Waktu **${testForm.time_display}** • **${testForm.event_name}** (${catLabel}) untuk **${athleteName}** tersimpan.`,
          'Hasil Tes Tersimpan'
        );
      }
      setTestForm((f) => ({ ...f, id: null, time_display: '', time_seconds: '' }));
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, testForm.id ? 'Gagal Memperbarui Tes' : 'Gagal Menyimpan Tes');
    }
  };

  const handleBulkImportTests = async (rows, skipped = 0) => {
    try {
      await bulkCreateTestResults(rows);
      const skipNote = skipped > 0 ? ` (${skipped} baris dilewati karena nama atlet tidak ditemukan)` : '';
      showAlert(
        'success',
        `**${rows.length} hasil tes** berhasil diimport${skipNote}.`,
        'Import Berhasil'
      );
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Import Hasil Tes');
    }
  };

  const handleSaveBatchTests = async (payloads) => {
    try {
      await Promise.all(payloads.map((p) => createTestResult(p)));
      const eventName = payloads[0]?.event_name || '';
      showAlert(
        'success',
        `**${payloads.length} hasil tes** (${eventName}) dari Stopwatch berhasil disimpan ke riwayat.`,
        'Hasil Stopwatch Tersimpan'
      );
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Menyimpan Hasil Stopwatch');
    }
  };

  const handleDeleteTest = (id) => {
    const target = tests.find((t) => t.id === id);
    openConfirm({
      title: 'Hapus Hasil Tes?',
      message: target
        ? `Hasil tes "${target.event_name}" (${target.time_display}) milik "${target.athletes?.name || 'atlet'}" akan dihapus permanen.`
        : 'Hasil tes ini akan dihapus permanen.',
      onConfirm: async () => {
        try {
          await deleteTestResult(id);
          const info = target
            ? `Hasil tes **${target.event_name}** (**${target.time_display}**) milik **${target.athletes?.name || 'atlet'}** dihapus.`
            : 'Hasil tes berhasil dihapus.';
          showAlert('success', info, 'Hasil Tes Dihapus');
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus Tes');
        }
      }
    });
  };

  // Handler CRUD Nomor Tes & Gaya Renang
  const handleAddEvent = async (payload) => {
    try {
      await createTestEvent(payload);
      const jenis = payload.category === 'gaya' ? 'Gaya renang' : 'Nomor tes';
      showAlert('success', `${jenis} **${payload.name}** berhasil ditambahkan.`, 'Berhasil Ditambahkan');
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Menambahkan');
    }
  };

  const handleUpdateEvent = async (id, payload) => {
    try {
      await updateTestEvent(id, payload);
      const jenis = payload.category === 'gaya' ? 'Gaya renang' : 'Nomor tes';
      showAlert('success', `${jenis} **${payload.name}** berhasil diperbarui.`, 'Berhasil Diperbarui');
      await loadAll();
    } catch (err) {
      showAlert('error', err.message, 'Gagal Memperbarui');
    }
  };

  const handleDeleteEvent = (id) => {
    const target = testEvents.find((ev) => ev.id === id);
    openConfirm({
      title: 'Hapus Data?',
      message: `"${target?.name || 'data ini'}" akan dihapus dari daftar.`,
      onConfirm: async () => {
        try {
          await deleteTestEvent(id);
          showAlert('success', `**${target?.name || 'Data'}** telah dihapus.`, 'Berhasil Dihapus');
          await loadAll();
        } catch (err) {
          showAlert('error', err.message, 'Gagal Menghapus');
        }
      }
    });
  };

  if (view === 'landing') {
    return (
      <>
        <GlobalAlert alert={alert} onClose={() => setAlert(null)} />
        <LandingPage
          onEnterLogin={() => setView('login')}
          athleteCount={athletes.length}
          totalVolume={totalVolume}
          testCount={tests.length}
        />
      </>
    );
  }

  if (view === 'login') {
    return (
      <>
        <GlobalAlert alert={alert} onClose={() => setAlert(null)} />
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onBack={() => setView('landing')}
        />
      </>
    );
  }

  return (
    <>
      <GlobalAlert alert={alert} onClose={() => setAlert(null)} />
      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        variant={confirmState.variant}
        loading={confirmLoading}
        onConfirm={executeConfirm}
        onClose={closeConfirm}
      />
      <DashboardLayout tab={tab} setTab={handleSetTab} onLogout={handleLogout}>
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-10 h-10 rounded-full border-4 border-sky-100 border-t-sky-600 animate-spin" />
            <p className="text-sm font-bold text-slate-600">Memuat data...</p>
          </div>
        ) : (
          <>
            {tab === 'dashboard' && (
              <DashboardTab
                athletes={athletes}
                logs={logs}
                tests={tests}
                totalVolume={totalVolume}
                teamMonthlyData={teamMonthlyData}
                setTab={handleSetTab}
                onSelectAthleteProgress={(id) => {
                  setSelectedAthleteId(id);
                  handleSetTab('progress');
                }}
              />
            )}
            {tab === 'progress' && (
              <ProgressTab
                athletes={athletes}
                logs={logs}
                tests={tests}
                testEvents={testEvents}
                testCategories={testCategories}
                selectedAthleteId={selectedAthleteId}
                setSelectedAthleteId={setSelectedAthleteId}
              />
            )}
            {tab === 'athletes' && (
              <AthletesTab
                athletes={athletes}
                classifications={classifications}
                athleteForm={athleteForm}
                setAthleteForm={setAthleteForm}
                onSaveAthlete={handleSaveAthlete}
                onDeleteAthlete={handleDeleteAthlete}
                onDeleteAllAthletes={handleDeleteAllAthletes}
                onBulkImportAthletes={handleBulkImportAthletes}
                onShowAlert={showAlert}
              />
            )}
            {tab === 'classifications' && (
              <ClassificationsTab
                classifications={classifications}
                onAddClassification={handleAddClassification}
                onUpdateClassification={handleUpdateClassification}
                onDeleteClassification={handleDeleteClassification}
              />
            )}
            {tab === 'logs' && (
              <TrainingLogsTab
                athletes={athletes}
                months={MONTHS}
                logs={logs}
                logForm={logForm}
                setLogForm={setLogForm}
                onAddLog={handleAddLog}
                onDeleteLog={handleDeleteLog}
              />
            )}
            {tab === 'tests' && (
              <TestResultsTab
                athletes={athletes}
                tests={tests}
                testEvents={testEvents}
                testCategories={testCategories}
                testForm={testForm}
                setTestForm={setTestForm}
                onAddTest={handleAddTest}
                onDeleteTest={handleDeleteTest}
                onBulkImportTests={handleBulkImportTests}
                onShowAlert={showAlert}
              />
            )}
            {tab === 'test_categories' && (
              <TestCategoriesTab
                testCategories={testCategories}
                onAddCategory={handleAddCategory}
                onUpdateCategory={handleUpdateCategory}
                onDeleteCategory={handleDeleteCategory}
              />
            )}
            {tab === 'comparisons' && (
              <ComparisonsTab
                comparisons={comparisons}
                classifications={classifications}
                athletes={athletes}
                tests={tests}
                onAddComparison={handleAddComparison}
                onUpdateComparison={handleUpdateComparison}
                onDeleteComparison={handleDeleteComparison}
              />
            )}
            {tab === 'annual_prob' && (
              <AnnualProbabilityTab
                annualProbabilities={annualProbabilities}
                classifications={classifications}
                athletes={athletes}
                tests={tests}
                onBulkImport={handleBulkImportAnnual}
                onDeleteAnnualProbability={handleDeleteAnnual}
                onDeleteAnnualByYear={handleDeleteAnnualByYear}
                onShowAlert={showAlert}
              />
            )}
            {tab === 'stopwatch' && (
              <StopwatchTab
                athletes={athletes}
                testEvents={testEvents}
                testCategories={testCategories}
                onSaveBatchTests={handleSaveBatchTests}
                onShowAlert={showAlert}
              />
            )}
            {tab === 'events' && (
              <TestEventsTab
                testEvents={testEvents}
                testCategories={testCategories}
                onAddEvent={handleAddEvent}
                onUpdateEvent={handleUpdateEvent}
                onDeleteEvent={handleDeleteEvent}
              />
            )}
            {tab === 'styles' && (
              <StylesTab
                testEvents={testEvents}
                onAddEvent={handleAddEvent}
                onUpdateEvent={handleUpdateEvent}
                onDeleteEvent={handleDeleteEvent}
              />
            )}
            {tab === 'profile' && (
              <ProfileTab
                athletes={athletes}
                logs={logs}
                tests={tests}
                onLogout={handleLogout}
              />
            )}
          </>
        )}
      </DashboardLayout>
    </>
  );
}
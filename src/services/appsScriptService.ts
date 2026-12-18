import { ComplaintEntity, DiscussionEntity } from '../types/sipandu';
import { SecurityGuard } from '../utils/securityGuard';

export interface SubmitComplaintResponse {
  status: string;
  message: string;
  aiReply?: string | null;
}

export interface FeedSyncResult {
  complaints: ComplaintEntity[];
  discussions: DiscussionEntity[];
}

const BULAN_NAMA = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function currentBulanTahun(): string {
  const now = new Date();
  return `${BULAN_NAMA[now.getMonth()]} ${now.getFullYear()}`;
}

export function formatIndonesianDate(ms: number): string {
  const d = new Date(ms);
  const day = String(d.getDate()).padStart(2, '0');
  const month = BULAN_NAMA[d.getMonth()] || 'Jan';
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatIndonesianTime(ms: number): string {
  const d = new Date(ms);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} WIB`;
}

export function mapSheetStatus(rawStatus: string): string {
  const upper = rawStatus.trim().toUpperCase();
  if (upper.includes('SELESAI')) return 'Selesai Ditindaklanjuti';
  if (upper.includes('DITOLAK')) return 'Tidak Memenuhi Kriteria';
  if (upper.includes('MENUNGGU')) return 'Menunggu Verifikasi';
  if (upper.includes('PROSES')) return 'Sedang Diproses';
  if (rawStatus.trim()) return SecurityGuard.sanitizeText(rawStatus, 60);
  return 'Sedang Diproses';
}

export function extractLocationAndMessage(rawPesan: string): { location: string; body: string } {
  const trimmed = SecurityGuard.sanitizeText(rawPesan, SecurityGuard.MAX_DESCRIPTION_LENGTH + 120);
  const match = trimmed.match(/^\[Lokasi:\s*(.*?)\]\s*([\s\S]*)$/);
  if (match) {
    const loc = SecurityGuard.sanitizeText(match[1], SecurityGuard.MAX_LOCATION_LENGTH) || 'Tidak Disebutkan';
    const body = SecurityGuard.sanitizeText(match[2], SecurityGuard.MAX_DESCRIPTION_LENGTH) || trimmed;
    return { location: loc, body };
  }
  return { location: 'RSUD Aeramo', body: trimmed };
}

function parseDateDDMMYYYYHHMM(dateLabel: string): number | null {
  const match = dateLabel.match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})$/);
  if (!match) return null;
  const [, dd, mm, yyyy, hh, min] = match;
  const parsed = new Date(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(min)).getTime();
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseDiscussionsFromJawaban(
  ticketNumber: string,
  rawJawaban: string
): DiscussionEntity[] {
  if (!rawJawaban.trim()) return [];
  const processed = rawJawaban.replace(/\\n\\n/g, '\n\n');
  const chunks = processed
    .split('\n\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const baseTime = Date.now() - chunks.length * 60_000;

  return chunks.map((item, index) => {
    const match = item.match(/^\[(.*?)\]\s*([\s\S]*)$/);
    if (match) {
      const dateLabel = SecurityGuard.sanitizeText(match[1], 40);
      const rawBody = SecurityGuard.sanitizeText(
        match[2].split(' | IMG: ')[0],
        SecurityGuard.MAX_REPLY_LENGTH
      );
      const parsedTs = parseDateDDMMYYYYHHMM(dateLabel) ?? baseTime + index * 60_000;
      return {
        id: Date.now() + index,
        ticketNumber,
        senderName: dateLabel ? `Tanggapan RS (${dateLabel})` : 'Petugas RSUD',
        isHospitalStaff: true,
        message: rawBody || SecurityGuard.sanitizeText(item, SecurityGuard.MAX_REPLY_LENGTH),
        timestamp: parsedTs,
      };
    }
    return {
      id: Date.now() + index,
      ticketNumber,
      senderName: 'Tanggapan RSUD',
      isHospitalStaff: true,
      message: SecurityGuard.sanitizeText(item.split(' | IMG: ')[0], SecurityGuard.MAX_REPLY_LENGTH),
      timestamp: baseTime + index * 60_000,
    };
  });
}

export const appsScriptService = {
  async submitComplaint(params: {
    nama: string;
    kategori: string;
    ruangan: string;
    detail: string;
  }): Promise<SubmitComplaintResponse> {
    const effectiveName = SecurityGuard.sanitizeForSheet(
      params.nama.trim() || 'Anonim',
      SecurityGuard.MAX_NAME_LENGTH
    );
    const effectiveCategory = SecurityGuard.sanitizeForSheet(
      params.kategori.trim() || 'Umum',
      SecurityGuard.MAX_TITLE_LENGTH
    );
    const effectiveRoom =
      SecurityGuard.sanitizeText(params.ruangan.trim(), SecurityGuard.MAX_LOCATION_LENGTH) ||
      'Tidak Disebutkan';
    const cleanDetail = SecurityGuard.sanitizeText(
      params.detail,
      SecurityGuard.MAX_DESCRIPTION_LENGTH
    );
    const formattedLaporan = SecurityGuard.sanitizeForSheet(
      `[Lokasi: ${effectiveRoom}]\n\n${cleanDetail}`,
      SecurityGuard.MAX_DESCRIPTION_LENGTH + 120
    );

    const response = await fetch('/api/apps-script', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        action: 'submit',
        nama: effectiveName,
        kategori: effectiveCategory,
        laporan: formattedLaporan,
        pesan: formattedLaporan,
      }),
    });

    if (!response.ok && response.status !== 302) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const responseBody = (await response.text()).trim();
    if (!responseBody) {
      return {
        status: 'success',
        message: 'Laporan berhasil dikirim ke Google Sheet!',
      };
    }

    try {
      const json = JSON.parse(responseBody);
      const status = String(json.status || '');
      if (status.toLowerCase() === 'success' || json.success === true) {
        const msg = SecurityGuard.sanitizeText(
          String(json.message || 'Laporan berhasil dikirim ke Google Sheet!'),
          300
        );
        const rawAi = json.ai_reply;
        const aiReply =
          rawAi && rawAi !== 'null' && String(rawAi).trim() !== ''
            ? SecurityGuard.sanitizeText(String(rawAi), SecurityGuard.MAX_REPLY_LENGTH)
            : null;
        return { status: 'success', message: msg, aiReply };
      }
      const errMsg = SecurityGuard.sanitizeText(
        String(json.message || json.error || 'Gagal memproses data di server.'),
        300
      );
      throw new Error(errMsg);
    } catch (e) {
      if (e instanceof Error && !e.message.includes('JSON')) {
        throw e;
      }
      if (
        responseBody.toLowerCase().includes('servicelogin') ||
        responseBody.toLowerCase().includes('script function not found')
      ) {
        throw new Error('Web App Apps Script mengembalikan halaman error/login.');
      }
      return {
        status: 'success',
        message: 'Laporan berhasil dikirim ke Google Sheet!',
      };
    }
  },

  async replyComplaint(id: string, pesan: string): Promise<string> {
    const cleanId = SecurityGuard.sanitizeText(id, 40);
    const cleanPesan = SecurityGuard.sanitizeForSheet(pesan, SecurityGuard.MAX_REPLY_LENGTH);

    const response = await fetch('/api/apps-script', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        action: 'reply',
        id: cleanId,
        pesan: cleanPesan,
      }),
    });

    if (!response.ok && response.status !== 302) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const responseBody = (await response.text()).trim();
    if (responseBody) {
      try {
        const json = JSON.parse(responseBody);
        const status = String(json.status || '');
        if (status.toLowerCase() === 'error') {
          throw new Error(
            SecurityGuard.sanitizeText(String(json.message || 'Gagal mengirim balasan.'), 300)
          );
        }
        const msg = SecurityGuard.sanitizeText(String(json.message || ''), 300);
        if (msg) return msg;
      } catch (e) {
        if (e instanceof Error && !e.message.includes('JSON')) throw e;
        if (responseBody.toLowerCase().includes('servicelogin')) {
          throw new Error('Web App Apps Script meminta login Google.');
        }
      }
    }
    return 'Balasan berhasil dikirim ke Google Sheet!';
  },

  async fetchFeed(): Promise<FeedSyncResult> {
    const response = await fetch('/api/apps-script?action=feed', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }
    const responseBody = await response.text();
    if (!responseBody.trim()) {
      throw new Error('Respons feed kosong');
    }

    const json = JSON.parse(responseBody);
    const statusStr = String(json.status || '');
    if (statusStr.toLowerCase() !== 'success') {
      throw new Error(
        SecurityGuard.sanitizeText(String(json.message || 'Gagal memuat papan transparansi'), 300)
      );
    }

    const dataArray = Array.isArray(json.data) ? json.data : [];
    const complaints: ComplaintEntity[] = [];
    const discussions: DiscussionEntity[] = [];
    const bulanTahun = currentBulanTahun();
    const now = Date.now();
    const dateStr = formatIndonesianDate(now);
    const timeStr = formatIndonesianTime(now);

    dataArray.forEach((item: Record<string, unknown>, i: number) => {
      if (!item || typeof item !== 'object') return;
      const rawId = SecurityGuard.sanitizeText(String(item.id || ''), 40);
      const id = rawId || `SHEET-${i + 1}`;
      const rawNama = SecurityGuard.sanitizeText(String(item.nama || ''), SecurityGuard.MAX_NAME_LENGTH);
      const isAnon = !rawNama || rawNama.toLowerCase() === 'anonim';
      const nama = isAnon ? 'Anonim' : rawNama;
      const kategori =
        SecurityGuard.sanitizeText(String(item.kategori || 'Umum'), SecurityGuard.MAX_TITLE_LENGTH) ||
        'Umum';
      const rawPesan = SecurityGuard.sanitizeText(
        String(item.pesan || ''),
        SecurityGuard.MAX_DESCRIPTION_LENGTH + 120
      );
      const { location, body: cleanMessage } = extractLocationAndMessage(rawPesan);
      const firstLine =
        cleanMessage.split('\n').find((line) => line.trim().length > 0) || cleanMessage;
      const title =
        firstLine.length > 72
          ? `${firstLine.slice(0, 69)}...`
          : firstLine || `Laporan ${kategori}`;
      const mappedStatus = mapSheetStatus(String(item.status || 'PROSES'));
      const rawJawaban = SecurityGuard.sanitizeText(
        String(item.jawaban || '').replace(/\\n\\n/g, '\n\n'),
        SecurityGuard.MAX_DESCRIPTION_LENGTH
      );
      const itemTimestamp = now - i * 60_000;

      complaints.push({
        ticketNumber: id,
        reporterName: nama,
        category: kategori,
        title,
        description: cleanMessage || rawPesan,
        responseType: rawJawaban ? 'Tanggapan RS' : '',
        officialResponse:
          rawJawaban ||
          'Laporan sudah masuk ke server Google Sheet dan sedang diproses oleh petugas.',
        timeStamp: itemTimestamp,
        bulanTahun,
        isArchived: false,
        location,
        urgency: 'Sedang (Kendala Layanan)',
        incidentDate: dateStr,
        incidentTime: timeStr,
        reporterPhone: '',
        reporterEmail: '',
        medicalRecordNumber: '',
        isAnonymous: isAnon,
        evidenceNote: '',
        status: mappedStatus,
        assignedUnit: 'Unit Pengaduan Masyarakat (UPM) RSUD',
        rating: 0,
        feedbackReview: '',
        createdAt: itemTimestamp,
        updatedAt: itemTimestamp,
      });

      if (rawJawaban) {
        discussions.push(...parseDiscussionsFromJawaban(id, rawJawaban));
      }
    });

    return { complaints, discussions };
  },

  async fetchDashboardData(): Promise<ComplaintEntity[]> {
    const response = await fetch('/api/apps-script', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }
    const responseBody = await response.text();
    if (!responseBody.trim()) {
      throw new Error('Respons dari Google Apps Script kosong');
    }
    const json = JSON.parse(responseBody);
    if (!json.success) {
      throw new Error(
        SecurityGuard.sanitizeText(
          String(json.error || 'Gagal memuat data dari spreadsheet'),
          300
        )
      );
    }

    const tableArray = Array.isArray(json.tableData) ? json.tableData : [];
    const list: ComplaintEntity[] = [];

    for (const item of tableArray) {
      if (!item || typeof item !== 'object') continue;
      const id = SecurityGuard.sanitizeText(String(item.id || ''), 40);
      if (!id) continue;
      const nama =
        SecurityGuard.sanitizeText(String(item.nama || 'Anonim'), SecurityGuard.MAX_NAME_LENGTH) ||
        'Anonim';
      const jenisAduan =
        SecurityGuard.sanitizeText(
          String(item.jenisAduan || 'Lainnya'),
          SecurityGuard.MAX_TITLE_LENGTH
        ) || 'Lainnya';
      const hal = SecurityGuard.sanitizeText(String(item.hal || ''), SecurityGuard.MAX_TITLE_LENGTH);
      const isi = SecurityGuard.sanitizeText(
        String(item.isi || ''),
        SecurityGuard.MAX_DESCRIPTION_LENGTH
      );
      const jenisJawaban = SecurityGuard.sanitizeText(String(item.jenisJawaban || ''), 60);
      const jawaban = SecurityGuard.sanitizeText(
        String(item.jawaban || ''),
        SecurityGuard.MAX_DESCRIPTION_LENGTH
      );
      const bulanTahun = SecurityGuard.sanitizeText(String(item.bulanTahun || ''), 30);
      const tanggalRaw = Number(item.tanggalRaw) || Date.now();

      list.push({
        ticketNumber: id,
        reporterName: nama,
        category: jenisAduan,
        title: hal,
        description: isi,
        responseType: jenisJawaban,
        officialResponse: jawaban,
        timeStamp: tanggalRaw,
        bulanTahun,
        isArchived: true,
        location: 'Poliklinik Rawat Jalan',
        urgency: 'Sedang (Kendala Layanan)',
        incidentDate: formatIndonesianDate(tanggalRaw),
        incidentTime: formatIndonesianTime(tanggalRaw),
        reporterPhone: '',
        reporterEmail: '',
        medicalRecordNumber: '',
        isAnonymous: nama.toLowerCase() === 'anonim',
        evidenceNote: '',
        status: jenisJawaban ? 'Selesai Ditindaklanjuti' : 'Sedang Diproses',
        assignedUnit: 'Unit Pengaduan Masyarakat (UPM) RSUD',
        rating: 0,
        feedbackReview: '',
        createdAt: tanggalRaw,
        updatedAt: tanggalRaw,
      });
    }

    return list;
  },
};

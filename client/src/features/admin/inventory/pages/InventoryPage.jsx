import { useCallback, useState } from 'react';
import { AlertTriangle, CheckCircle2, PackagePlus } from 'lucide-react';
import { useAuth } from '../../../auth/context/AuthContext';
import { useFeedback } from '../../../../shared/context/FeedbackProvider';
import { listBooks } from '../../../catalog/api/books';
import {
  listInventory,
  importStock,
  adjustStock,
  listTransactions,
} from '../api/inventoryApi';
import {
  CrudActionButton,
  CrudActions,
  CrudModal,
  CrudPage,
  CrudPagination,
  CrudStatusBadge,
  CrudTable,
  CrudToolbar,
} from '../../../../shared/components/admin/CrudLayout';
import {
  DEFAULT_PAGE_SIZE,
  normalizePageResult,
  useCrudPagination,
} from '../../../../shared/hooks/useCrudPagination';

const emptyTx = { content: [], page: 0, size: DEFAULT_PAGE_SIZE, totalPages: 1, totalElements: 0 };

export default function InventoryPage() {
  const { token } = useAuth();
  const { notify } = useFeedback();

  const fetcher = useCallback(
    (params) => listInventory(token, params),
    [token],
  );

  const {
    filters,
    setFilter,
    setPage,
    reload,
    pageData,
    rows: inventoryRows,
    loading,
    error,
  } = useCrudPagination(fetcher, { keyword: '', belowThreshold: '' }, {
    enabled: Boolean(token),
    onError: (msg) => notify('error', msg || 'Không thể tải tồn kho'),
  });

  const [books, setBooks] = useState([]);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [historyTarget, setHistoryTarget] = useState(null);
  const [transactions, setTransactions] = useState(emptyTx);
  const [txLoading, setTxLoading] = useState(false);
  const [txType, setTxType] = useState('');

  const loadBooks = async () => {
    try {
      const result = await listBooks(token, { page: 0, size: 100 });
      setBooks(result?.data ?? result?.content ?? []);
    } catch (err) {
      notify('error', err.message || 'Không thể tải danh sách sách');
    }
  };

  const openImport = async (item = null) => {
    setModal('import');
    setForm({ bookId: item?.bookId ?? '', quantity: 1, note: '', id: item?.id ?? null, title: item?.bookTitle ?? '' });
    if (!item) await loadBooks();
  };

  const openAdjust = (item) => {
    setModal('adjust');
    setForm({
      quantity: item.quantity,
      minThreshold: item.minThreshold,
      note: '',
      id: item.id,
      title: item.bookTitle,
    });
  };

  const loadTxPage = async (item, page = 0) => {
    setTxLoading(true);
    try {
      const result = await listTransactions(token, item.id, { type: txType, page, size: DEFAULT_PAGE_SIZE });
      setTransactions(normalizePageResult(result, page, DEFAULT_PAGE_SIZE));
    } catch (err) {
      notify('error', err.message || 'Không thể tải lịch sử kho');
    } finally {
      setTxLoading(false);
    }
  };

  const openHistory = async (item) => {
    setHistoryTarget(item);
    setModal('history');
    setTxType('');
    setTransactions(emptyTx);
    await loadTxPage(item, 0);
  };

  const closeModal = () => {
    setModal(null);
    setForm({});
    setHistoryTarget(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (modal === 'import') {
        if (!form.bookId || Number(form.quantity) <= 0) {
          notify('error', 'Vui lòng chọn sách và nhập số lượng hợp lệ');
          return;
        }
        await importStock(token, {
          items: [{ bookId: Number(form.bookId), quantity: Number(form.quantity) }],
          note: form.note?.trim() || null,
        });
        notify('success', 'Nhập kho thành công');
      } else {
        await adjustStock(token, form.id, {
          quantity: Number(form.quantity),
          minThreshold: Number(form.minThreshold),
          note: form.note?.trim() || null,
        });
        notify('success', 'Điều chỉnh tồn kho thành công');
      }
      closeModal();
      reload();
    } catch (err) {
      notify('error', err.message || 'Thao tác không thành công');
    } finally {
      setSaving(false);
    }
  };

  const lowStockCount = inventoryRows.filter((item) => item.belowThreshold).length;

  const columns = [
    {
      key: 'book',
      title: 'Sách / SKU',
      render: (item) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.bookTitle}</div>
          <code style={{ fontSize: '0.75rem', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4, color: '#475569' }}>
            {item.bookSku}
          </code>
        </div>
      ),
    },
    {
      key: 'quantity',
      title: 'Tồn thực tế',
      width: '120px',
      align: 'right',
      render: (item) => (
        <strong style={{ color: item.belowThreshold ? '#dc2626' : '#0f172a' }}>{item.quantity}</strong>
      ),
    },
    {
      key: 'minThreshold',
      title: 'Ngưỡng cảnh báo',
      width: '140px',
      align: 'right',
      render: (item) => <span style={{ color: '#475569' }}>{item.minThreshold}</span>,
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: '130px',
      align: 'center',
      render: (item) =>
        item.belowThreshold ? (
          <CrudStatusBadge tone="danger" icon={AlertTriangle}>
            Sắp hết
          </CrudStatusBadge>
        ) : (
          <CrudStatusBadge tone="success" icon={CheckCircle2}>
            Ổn định
          </CrudStatusBadge>
        ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '135px',
      align: 'center',
      render: (item) => (
        <CrudActions>
          <CrudActionButton preset="import" title="Nhập kho" onClick={() => openImport(item)} />
          <CrudActionButton preset="adjust" title="Điều chỉnh tồn kho" onClick={() => openAdjust(item)} />
          <CrudActionButton preset="history" title="Lịch sử biến động kho" onClick={() => openHistory(item)} />
        </CrudActions>
      ),
    },
  ];

  return (
    <CrudPage
      title="Quản lý tồn kho"
      description="Theo dõi tồn kho, nhập hàng mới, điều chỉnh số lượng và xem lịch sử biến động."
      primaryAction={{ label: 'Nhập kho', icon: PackagePlus, onClick: () => openImport() }}
      error={error}
    >
      <CrudToolbar
        searchValue={filters.keyword}
        onSearchChange={(val) => setFilter('keyword', val)}
        searchPlaceholder="Tìm theo tên sách hoặc SKU..."
        onRefresh={reload}
        refreshing={loading}
        totalElements={pageData.totalElements}
        totalLabel="sách trong kho"
      >
        <select
          value={filters.belowThreshold}
          onChange={(e) => setFilter('belowThreshold', e.target.value)}
        >
          <option value="">Tất cả tồn kho</option>
          <option value="true">Sắp hết (dưới ngưỡng)</option>
        </select>
      </CrudToolbar>

      {lowStockCount > 0 && (
        <div style={{ marginBottom: 12, padding: 12, borderRadius: 8, background: '#fff7ed', color: '#9a3412' }}>
          <AlertTriangle size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Có {lowStockCount} sách đang dưới ngưỡng tồn kho trên trang hiện tại.
        </div>
      )}

      <CrudTable
        columns={columns}
        rows={inventoryRows}
        loading={loading}
        emptyText="Chưa có dữ liệu tồn kho."
        pagination={pageData}
        onPageChange={setPage}
        itemLabel="sách"
      />

      {/* Modal Nhập kho / Điều chỉnh */}
      <CrudModal
        open={modal === 'import' || modal === 'adjust'}
        onClose={closeModal}
        title={modal === 'import' ? 'Nhập kho sách' : 'Điều chỉnh tồn kho'}
        subtitle={form.title || undefined}
        size="sm"
        onSubmit={submit}
        saving={saving}
        submitLabel={modal === 'import' ? 'Xác nhận nhập' : 'Lưu điều chỉnh'}
        cancelLabel="Hủy"
      >
        <label style={{ display: 'none' }}>
          Lọc loại biến động
          <select
            value={txType}
            onChange={async (event) => {
              const nextType = event.target.value;
              setTxType(nextType);
              if (historyTarget) {
                const result = await listTransactions(token, historyTarget.id, {
                  type: nextType,
                  page: 0,
                  size: DEFAULT_PAGE_SIZE,
                });
                setTransactions(normalizePageResult(result, 0, DEFAULT_PAGE_SIZE));
              }
            }}
          >
            <option value="">Tất cả</option>
            <option value="IMPORT">Nhập kho</option>
            <option value="ADJUSTMENT">Điều chỉnh</option>
            <option value="ORDER_RESERVE">Giữ hàng</option>
            <option value="ORDER_DEDUCT">Trừ kho</option>
            <option value="ORDER_CANCEL">Huỷ giữ hàng</option>
            <option value="CANCEL_RETURN">Hoàn kho</option>
            <option value="RETURN">Trả hàng</option>
          </select>
        </label>
        {modal === 'import' && !form.id && (
          <label>
            Chọn sách *
            <select
              required
              value={form.bookId}
              onChange={(e) => setForm({ ...form, bookId: e.target.value })}
            >
              <option value="">-- Chọn sách --</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title} ({book.sku})
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          {modal === 'import' ? 'Số lượng nhập *' : 'Tồn thực tế mới *'}
          <input
            type="number"
            min={modal === 'import' ? 1 : 0}
            required
            value={form.quantity ?? ''}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
        </label>

        {modal === 'adjust' && (
          <label>
            Ngưỡng cảnh báo *
            <input
              type="number"
              min="0"
              required
              value={form.minThreshold ?? ''}
              onChange={(e) => setForm({ ...form, minThreshold: e.target.value })}
            />
          </label>
        )}

        <label>
          Ghi chú
          <textarea
            value={form.note ?? ''}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="Nhập ghi chú phiếu kho..."
          />
        </label>
      </CrudModal>

      {/* Modal Lịch sử biến động kho */}
      <CrudModal
        open={modal === 'history'}
        onClose={closeModal}
        title="Lịch sử biến động kho"
        subtitle={historyTarget ? `${historyTarget.bookTitle} (${historyTarget.bookSku})` : undefined}
        size="md"
      >
        <label style={{ display: 'block', marginBottom: 12 }}>
          Lọc loại biến động
          <select
            value={txType}
            onChange={async (event) => {
              const nextType = event.target.value;
              setTxType(nextType);
              if (historyTarget) await loadTxPage(historyTarget, 0);
            }}
          >
            <option value="">Tất cả</option>
            <option value="IMPORT">Nhập kho</option>
            <option value="ADJUSTMENT">Điều chỉnh</option>
            <option value="ORDER_RESERVE">Giữ hàng</option>
            <option value="ORDER_DEDUCT">Trừ kho</option>
            <option value="ORDER_CANCEL">Huỷ giữ hàng</option>
            <option value="CANCEL_RETURN">Hoàn kho</option>
            <option value="RETURN">Trả hàng</option>
          </select>
        </label>
        {txLoading ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>Đang tải lịch sử...</p>
        ) : transactions.content.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>Chưa có lịch sử biến động.</p>
        ) : (
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden' }}>
            <table className="crud-table">
              <thead>
                <tr>
                  <th>Loại</th>
                  <th style={{ textAlign: 'right' }}>Biến động</th>
                  <th>Ghi chú</th>
                  <th style={{ textAlign: 'right' }}>Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {transactions.content.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <CrudStatusBadge tone={row.delta >= 0 ? 'success' : 'warning'}>
                        {row.type}
                      </CrudStatusBadge>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: row.delta >= 0 ? '#166534' : '#b45309' }}>
                      {row.qtyBefore} → {row.qtyAfter} ({row.delta > 0 ? `+${row.delta}` : row.delta})
                    </td>
                    <td style={{ color: '#475569' }}>{row.createdBy || 'Hệ thống'}</td>
                    <td style={{ color: '#475569' }}>{row.note || '—'}</td>
                    <td style={{ textAlign: 'right', color: '#64748b', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                      {row.createdAt ? new Date(row.createdAt).toLocaleString('vi-VN') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <CrudPagination
              page={transactions.page}
              size={transactions.size}
              totalElements={transactions.totalElements}
              totalPages={transactions.totalPages}
              itemCount={transactions.content.length}
              itemLabel="giao dịch"
              onPageChange={(nextPage) => loadTxPage(historyTarget, nextPage)}
            />
          </div>
        )}
      </CrudModal>
    </CrudPage>
  );
}

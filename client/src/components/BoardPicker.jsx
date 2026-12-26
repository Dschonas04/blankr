import { useCallback, useEffect, useState } from 'react';
import { setState, showToast, useStore } from '../store';
import * as collab from '../collab';
import { IconKreuz } from './Icons';

/**
 * Board-Verwaltung. Boards liegen auf dem Server und ueberleben dort
 * Neustarts -- im Gegensatz zu den frueheren Raeumen, die verschwanden,
 * sobald der letzte Teilnehmer die Seite schloss.
 */
export default function BoardPicker() {
  const open = useStore((s) => s.boardPickerOpen);
  const boards = useStore((s) => s.boards);
  const currentBoard = useStore((s) => s.collabRoom);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [renaming, setRenaming] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setState({ boards: await collab.listBoards() });
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
  }, [open, refresh]);

  if (!open) return null;

  const close = () => setState({ boardPickerOpen: false });

  const create = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    try {
      const board = await collab.createBoard(trimmed);
      setName('');
      await refresh();
      openBoard(board);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const openBoard = (board) => {
    const url = new URL(window.location);
    url.searchParams.set('board', board.id);
    url.searchParams.delete('room');
    history.replaceState(null, '', url);
    collab.disconnect();
    collab.connect(board.id, board.name);
    setState({ boardPickerOpen: false });
  };

  const rename = async (board, value) => {
    const trimmed = value.trim();
    setRenaming(null);
    if (!trimmed || trimmed === board.name) return;
    try {
      await collab.renameBoard(board.id, trimmed);
      await refresh();
    } catch (err) {
      showToast(err.message);
    }
  };

  const remove = async (board) => {
    if (!window.confirm(`Board „${board.name}" endgültig löschen?`)) return;
    try {
      await collab.deleteBoard(board.id);
      if (currentBoard === board.id) collab.disconnect();
      await refresh();
    } catch (err) {
      showToast('Löschen nicht möglich: arbeitet gerade jemand darauf?');
    }
  };

  return (
    <div className="dialog-grund" onPointerDown={close}>
      <div className="dialog" onPointerDown={(e) => e.stopPropagation()} role="dialog" aria-label="Boards">
        <header>
          <h2>Boards</h2>
          <button type="button" className="symbolknopf" onClick={close} title="Schließen" aria-label="Schließen">
            <IconKreuz />
          </button>
        </header>

        <form className="feld-zeile" onSubmit={create}>
          <input
            type="text"
            className="eingabe"
            aria-label="Name des neuen Boards"
            placeholder="Name des neuen Boards"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
          />
          <button type="submit" className="knopf primaer" disabled={busy || !name.trim()}>
            Anlegen
          </button>
        </form>

        {error && <p className="fehler" role="alert">{error}</p>}

        {!boards.length && !error && <p className="leer">Noch keine Boards. Lege oben eines an.</p>}

        {boards.length > 0 && <ul className="liste">
          {boards.map((board) => (
            <li key={board.id} className={board.id === currentBoard ? 'aktuell' : ''}>
              {renaming === board.id ? (
                <input
                  className="eingabe"
                  aria-label="Neuer Name"
                  autoFocus
                  defaultValue={board.name}
                  onBlur={(e) => rename(board, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.target.blur();
                    if (e.key === 'Escape') setRenaming(null);
                  }}
                />
              ) : (
                <button type="button" className="liste-oeffnen" onClick={() => openBoard(board)}>
                  <strong>{board.name}</strong>
                  <span className="liste-angaben">
                    <span>{new Date(board.updatedAt).toLocaleString('de-DE', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}</span>
                    {board.online > 0 && <em className="pille gut">{board.online} online</em>}
                  </span>
                </button>
              )}
              <span className="liste-aktionen">
                <button type="button" className="knopf leise klein" onClick={() => setRenaming(board.id)} title="Umbenennen">
                  Umbenennen
                </button>
                <button type="button" className="knopf leise klein gefahr" onClick={() => remove(board)} title="Löschen">
                  Löschen
                </button>
              </span>
            </li>
          ))}
        </ul>}

        <p className="leise-text">
          Boards werden auf dem Server gespeichert und überstehen einen Neustart. Ohne
          geöffnetes Board arbeitest du lokal, dieser Stand liegt nur in diesem Browser.
        </p>
      </div>
    </div>
  );
}

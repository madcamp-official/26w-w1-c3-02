// 화면 가운데에 뜨는 팝업
import { useEffect, useRef } from "react";

// onConfirm이 있으면 '취소'와 함께 둘 중 하나를 고르는 팝업, 없으면 '확인'만 있는 알림이다.
// onClose: 취소나 확인을 누르거나 Esc를 눌렀을 때
export default function Popup({ title, children, confirmLabel = "확인", onConfirm, onClose }) {
  const popupRef = useRef(null);
  const mainButtonRef = useRef(null);

  // showModal로 열면 뒤 화면이 눌리지 않고, 항상 맨 위에 뜬다
  useEffect(() => {
    const popup = popupRef.current;
    popup.showModal();
    mainButtonRef.current.focus();
    return () => popup.close();
  }, []);

  function handleEsc(event) {
    event.preventDefault();
    onClose();
  }

  return (
    <dialog ref={popupRef} className="popup" aria-labelledby="popup-title" onCancel={handleEsc}>
      <h2 id="popup-title">{title}</h2>
      {children}
      <div className="popup-buttons">
        {onConfirm && <button type="button" className="button" onClick={onClose}>취소</button>}
        <button ref={mainButtonRef} type="button" className="button main-button" onClick={onConfirm ?? onClose}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}

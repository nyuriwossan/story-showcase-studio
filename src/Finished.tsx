import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { download } from "./io";
import "./finished.css";

export function canShare(file: File) {
  try {
    return !!navigator.share && !!navigator.canShare?.({ files: [file] });
  } catch {
    return false;
  }
}

function Original({ file, existingURL }: { file: File; existingURL?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [size, measure] = useState("画像を確認中…");
  const [message, say] = useState("");
  const [sharing, setSharing] = useState(false);
  useLayoutEffect(() => {
    // Keep the source alive while Safari shows its callout or switches to Photos.
    // An existing preview owns its own URL and outlives this dialog.
    const src = existingURL || URL.createObjectURL(file);
    const image = ref.current!;
    image.src = src;
    return () => {
      image.removeAttribute("src");
      if (!existingURL) URL.revokeObjectURL(src);
    };
  }, [file, existingURL]);
  async function share() {
    setSharing(true);
    try {
      await navigator.share({ files: [file] });
      say("共有画面を閉じました。保存先で画像を確認してください。");
    } catch (e) {
      say(
        e instanceof DOMException && e.name === "AbortError"
          ? "共有をキャンセルしました。"
          : "共有できませんでした。ダウンロードも使えます。",
      );
    } finally {
      setSharing(false);
    }
  }
  return (
    <>
      <figure>
        <img
          ref={ref}
          alt={"完成画像 " + file.name}
          onLoad={(e) =>
            measure(
              e.currentTarget.naturalWidth +
                " × " +
                e.currentTarget.naturalHeight +
                " px",
            )
          }
          onError={() =>
            measure("画像を表示できません。ダウンロードをお試しください。")
          }
        />
        <figcaption>
          <b>{file.name}</b>
          <span>
            {size}　{file.size.toLocaleString("ja-JP")} バイト
          </span>
        </figcaption>
      </figure>
      <div className="saveActions">
        <button
          onClick={() => {
            download(file, file.name);
            say("「ファイル」のダウンロード先を確認してください。");
          }}
        >
          ダウンロード
        </button>
        {canShare(file) && (
          <button disabled={sharing} onClick={share}>
            共有
          </button>
        )}
      </div>
      <p role="status">
        {message || "保存後は「写真」または「ファイル」で確認してください。"}
      </p>
    </>
  );
}

function Viewer({
  pages,
  existingURL,
  close,
  back,
}: {
  pages: File[];
  existingURL?: string;
  close: () => void;
  back: string;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  useLayoutEffect(() => {
    const el = modal.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return createPortal(
    <dialog
      className="finished"
      ref={modal}
      aria-label="完成画像の保存"
      onCancel={close}
    >
      <div className="saveBody">
        <div className="saveTop">
          <button onClick={close}>‹ {back}</button>
          <b>完成画像の保存</b>
        </div>
        <p className="saveHow">
          画像を長押しして「写真に保存」または「写真に追加」を選びます。
        </p>
        {pages.length > 1 && (
          <div className="savePages">
            <button disabled={!index} onClick={() => select(index - 1)}>
              ‹ 前の画像
            </button>
            <b aria-live="polite">
              {index + 1} / {pages.length}
            </b>
            <button
              disabled={index === pages.length - 1}
              onClick={() => select(index + 1)}
            >
              次の画像 ›
            </button>
          </div>
        )}
        <Original key={index} file={pages[index]} existingURL={existingURL} />
        <p>
          画像は出力した解像度のままです。市松模様は透明部分を示します。元のPNGを確実に残すには「ダウンロード」で「ファイル」に保存してください。
        </p>
      </div>
    </dialog>,
    document.body,
  );
}

export function Finished({
  pages,
  existingURL,
  back = "編集に戻る",
}: {
  pages: File[];
  existingURL?: string;
  back?: string;
}) {
  const [open, show] = useState(false);
  return (
    <>
      <button className="viewOriginal" onClick={() => show(true)}>
        完成画像を表示
      </button>
      {open && (
        <Viewer
          pages={pages}
          existingURL={existingURL}
          back={back}
          close={() => show(false)}
        />
      )}
    </>
  );
}

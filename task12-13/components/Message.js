export default function Message({ message }) {
  if (!message) return null;

  return (
    <div className={`message message--${message.kind}`} role="alert">
      {message.text}
    </div>
  );
}

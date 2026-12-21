/** Marks orders placed through a partner site (for example Sperolife). Shop orders show nothing. */
export default function ChannelBadge({ order, className = "" }) {
  if (!order?.channel) return null;
  const name = order.channel.charAt(0).toUpperCase() + order.channel.slice(1);
  return (
    <span title={order.externalId ? `${name} order ${order.externalId}` : `${name} order`} className={`inline-flex items-center rounded-md bg-violet-50 px-1.5 py-0.5 text-[11px] font-semibold text-violet-700 ring-1 ring-inset ring-violet-600/20 ${className}`}>
      {name}
    </span>
  );
}

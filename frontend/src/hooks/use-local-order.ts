import { useState } from "react";

/**
 * Items in a reorder the user just made. The new order shows at once, in the
 * same render that ends the drag, and gives way to the server's list when it
 * comes back. `setOrder(null)` drops it (a failed save).
 */
export function useLocalOrder<T extends { id: number }>(items: T[]) {
  const [order, setOrder] = useState<number[] | null>(null);
  const [seen, setSeen] = useState(items);
  if (seen !== items) {
    setSeen(items);
    setOrder(null);
  }
  const shown = order ? order.flatMap((id) => items.filter((item) => item.id === id)) : items;
  return [shown, setOrder] as const;
}

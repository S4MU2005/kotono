/** Layout sem menu: a aula ocupa a tela inteira. */
export default function FocusLayout({ children }: LayoutProps<"/">) {
  return <div className="flex min-h-full flex-1 flex-col">{children}</div>;
}

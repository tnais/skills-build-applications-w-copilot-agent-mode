type Props = { title: string; description: string };

// Keep this fallback component available for capabilities that have not yet received a data view.
export function CapabilityCard({ title, description }: Props) {
  return <section className="card h-100"><div className="card-body"><h2 className="h4">{title}</h2><p>{description}</p><p role="status">Implementation pending</p></div></section>;
}

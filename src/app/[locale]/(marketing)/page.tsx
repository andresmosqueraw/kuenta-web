import { redirect } from 'next/navigation';

type IIndexProps = {
  params: Promise<{ locale: string }>;
};

export default async function Index(props: IIndexProps) {
  const { locale } = await props.params;

  // Redirect to mesas page as the default landing page
  redirect(`/${locale}/mesas`);
};

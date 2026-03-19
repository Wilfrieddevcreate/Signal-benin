import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Signaler un problème",
  description:
    "Signalez un problème urbain dans votre ville au Bénin : route dégradée, éclairage en panne, déchets. Prenez une photo et envoyez en quelques secondes.",
};

export default function NewReportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

import { ProjectsBoard } from "@/components/dashboard/projects-board";
import { serverFetch } from "@/lib/server/api";
import type { Customer, Paginated, Project } from "@/lib/types";

export const metadata = { title: "Projetos" };

export default async function ProjectsPage() {
  const [projectsData, customersData] = await Promise.all([
    serverFetch<Paginated<Project>>("projects/?page_size=100", { auth: true }),
    serverFetch<Paginated<Customer>>("crm/customers/?page_size=100", { auth: true }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-white">Projetos</h1>
      <ProjectsBoard initial={projectsData.results} customers={customersData.results} />
    </div>
  );
}

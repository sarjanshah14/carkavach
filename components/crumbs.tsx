import { Fragment } from "react";
import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";

export function Crumbs({ trail, here }: { trail: [string, string][]; here?: string }) {
  return (
    <Breadcrumb className="wrap pt-2">
      <BreadcrumbList className="text-foreground/80">
        {[["Home", "/"] as [string, string], ...trail].map(([name, href], i) => (
          <Fragment key={href}>
            {i > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem><BreadcrumbLink render={<Link href={href} />} className="py-1">{name}</BreadcrumbLink></BreadcrumbItem>
          </Fragment>
        ))}
        {here && <><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>{here}</BreadcrumbPage></BreadcrumbItem></>}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

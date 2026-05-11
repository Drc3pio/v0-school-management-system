import { Button } from '@/components/ui/button'
import { 
  GraduationCap, 
  Users, 
  Calendar, 
  ClipboardCheck, 
  BookOpen, 
  Bell,
  CheckCircle2,
  ArrowRight
} from 'lucide-react'
import Link from 'next/link'

const features = [
  {
    icon: Users,
    title: 'User Management',
    description: 'Manage administrators, teachers, and students with role-based access control.',
  },
  {
    icon: BookOpen,
    title: 'Class & Subject Management',
    description: 'Organize classes, assign teachers, and manage subject curriculum efficiently.',
  },
  {
    icon: Calendar,
    title: 'Timetable Scheduling',
    description: 'Create and manage class schedules with an intuitive weekly view.',
  },
  {
    icon: ClipboardCheck,
    title: 'Attendance Tracking',
    description: 'Mark and monitor student attendance with detailed reports.',
  },
  {
    icon: GraduationCap,
    title: 'Grades & Assessments',
    description: 'Create assessments, enter grades, and generate report cards.',
  },
  {
    icon: Bell,
    title: 'Announcements',
    description: 'Broadcast school-wide or class-specific announcements instantly.',
  },
]

const benefits = [
  'Role-based access for admins, teachers, and students',
  'Real-time data synchronization',
  'Comprehensive reporting and analytics',
  'Secure and scalable architecture',
  'Mobile-friendly responsive design',
  'Easy to use intuitive interface',
]

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold">EduManage</span>
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center rounded-full border px-4 py-1.5 text-sm">
            <span className="mr-2 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
              New
            </span>
            Streamlined School Management
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl text-balance">
            Manage Your School with Ease
          </h1>
          <p className="mb-8 text-lg text-muted-foreground md:text-xl text-pretty">
            A comprehensive school management system that empowers administrators, 
            teachers, and students to collaborate efficiently and achieve academic excellence.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button size="lg" asChild>
              <Link href="/auth/sign-up">
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/auth/login">Sign in to Dashboard</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight">
              Everything You Need
            </h2>
            <p className="text-muted-foreground">
              Powerful features to manage every aspect of your educational institution.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border bg-card p-6 transition-colors hover:bg-muted/50"
              >
                <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="mb-4 text-3xl font-bold tracking-tight">
                Built for Modern Schools
              </h2>
              <p className="mb-8 text-muted-foreground">
                EduManage is designed with the latest technologies to provide a seamless 
                experience for all users while ensuring data security and reliability.
              </p>
              <ul className="space-y-4">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border bg-gradient-to-br from-primary/5 to-primary/10 p-8 lg:p-12">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-background p-6 shadow-sm">
                  <div className="text-3xl font-bold text-primary">500+</div>
                  <div className="text-sm text-muted-foreground">Students Capacity</div>
                </div>
                <div className="rounded-lg bg-background p-6 shadow-sm">
                  <div className="text-3xl font-bold text-primary">50+</div>
                  <div className="text-sm text-muted-foreground">Classes Supported</div>
                </div>
                <div className="rounded-lg bg-background p-6 shadow-sm">
                  <div className="text-3xl font-bold text-primary">100%</div>
                  <div className="text-sm text-muted-foreground">Data Security</div>
                </div>
                <div className="rounded-lg bg-background p-6 shadow-sm">
                  <div className="text-3xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-muted-foreground">System Availability</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t bg-muted/30 py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight">
            Ready to Transform Your School?
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-muted-foreground">
            Join thousands of educational institutions that trust EduManage 
            for their school management needs.
          </p>
          <Button size="lg" asChild>
            <Link href="/auth/sign-up">
              Get Started Now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="font-semibold">EduManage</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built with Next.js and Supabase
          </p>
        </div>
      </footer>
    </div>
  )
}

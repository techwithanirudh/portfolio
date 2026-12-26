'use client'

// Adapted from fumadocs-ui layouts/home/slots/header.js (MIT, (c) Fuma Nama):
// the nav link classes, the title link and the two link item renderers
import { NavigationMenu } from '@base-ui/react/navigation-menu'
import Link from 'fumadocs-core/link'
import type { MainItemType } from 'fumadocs-ui/layouts/shared'
import { useLenis } from 'lenis/react'
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Icons } from '@/components/icons/icons'
import { TitleDot } from '@/components/layout/sections/hero'
import { buttonVariants } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { linkItems } from '@/constants/navigation'
import { brandName } from '@/constants/site'
import { prefersReducedMotion } from '@/lib/reduced-motion'
import { cn } from '@/lib/utils'

import { LinkItem } from './link-item'
import { SearchToggle } from './search-toggle'

const desktopLinkClassName =
  '[&_svg]:size-4 relative inline-flex items-center gap-1 whitespace-nowrap p-2 text-muted-foreground transition-colors after:absolute after:inset-x-2 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform hover:text-foreground data-[active=true]:text-foreground data-[active=true]:after:scale-x-100'

const mobileLinkClassName =
  '[&_svg]:size-4 inline-flex items-center gap-2 py-1.5 transition-colors hover:text-popover-foreground/50 data-[active=true]:font-medium data-[active=true]:text-primary'

function NavTitleLink({ href, onClick, ...props }: ComponentProps<'a'>) {
  const lenis = useLenis()

  return (
    <Link
      href={href}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || window.location.pathname !== href) {
          return
        }
        event.preventDefault()
        if (lenis) {
          lenis.scrollTo(0)
        } else {
          window.scrollTo({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            top: 0,
          })
        }
      }}
      {...props}
    />
  )
}

export const Header = () => (
  <HeaderNavigationMenu
    menu={
      <div className='flex flex-col p-4 pe-8.5 sm:flex-row sm:items-center sm:justify-end sm:gap-6'>
        {linkItems.map((item) => (
          <MobileNavigationMenuLinkItem
            className='lg:hidden'
            item={item}
            key={item.url}
          />
        ))}
      </div>
    }
  >
    <div className='relative flex w-full items-center'>
      <div className='flex items-center gap-2'>
        <NavTitleLink
          className='inline-flex items-center gap-2.5 font-semibold tracking-[-0.5px]'
          href='/'
        >
          <span>
            {brandName}
            <TitleDot />
          </span>
        </NavTitleLink>
      </div>
      <ul className='absolute left-1/2 flex -translate-x-1/2 flex-row items-center gap-2 max-lg:hidden'>
        {linkItems.map((item) => (
          <NavigationMenuLinkItem
            className='text-sm'
            item={item}
            key={item.url}
          />
        ))}
      </ul>
      <div className='ml-auto flex flex-row items-center justify-end gap-1.5 max-lg:hidden'>
        <SearchToggle className='-ms-1.5 me-1.5 text-muted-foreground hover:text-foreground' />
      </div>
    </div>
    <div className='ms-auto -me-1.5 hidden flex-row items-center md:flex lg:hidden'>
      <SearchToggle size='icon' />
      <CollapsibleTrigger
        aria-label='Toggle menu'
        className={buttonVariants({
          className: 'group',
          size: 'icon',
          variant: 'ghost',
        })}
      >
        <Icons.menu className='size-5.5 group-data-panel-open:hidden' />
        <Icons.close className='hidden size-5.5 group-data-panel-open:block' />
      </CollapsibleTrigger>
    </div>
  </HeaderNavigationMenu>
)

const HeaderNavigationMenu = ({
  menu,
  children,
}: {
  menu: ReactNode
  children: ReactNode
}) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)

  // A collapsible has no dismiss behavior of its own, so close the menu on
  // Escape or a press outside the header like the popup it replaces
  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const onPointerDown = (event: PointerEvent) => {
      if (
        !(
          event.target instanceof Node &&
          headerRef.current?.contains(event.target)
        )
      ) {
        setMenuOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  return (
    <Collapsible
      onOpenChange={setMenuOpen}
      open={menuOpen}
      render={
        <header
          className='sticky top-0 z-30 box-content w-full border-b border-dashed bg-background/80 backdrop-blur-sm transition-colors max-md:hidden'
          id='nd-nav'
          ref={headerRef}
        />
      }
    >
      <NavigationMenu.Root
        className='container border-border border-dashed bg-background/80 transition-colors *:mx-auto *:max-w-(--fd-layout-width) sm:border-x'
        render={<div />}
      >
        <NavigationMenu.List
          className='flex h-14 w-full items-center px-4 lg:px-6'
          render={<nav aria-label='Main' />}
        >
          {children}
        </NavigationMenu.List>
        <CollapsibleContent
          className='h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out-strong data-ending-style:h-0 data-starting-style:h-0 lg:hidden'
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest('a')) {
              setMenuOpen(false)
            }
          }}
        >
          {menu}
        </CollapsibleContent>
      </NavigationMenu.Root>
    </Collapsible>
  )
}

const NavigationMenuLinkItem = ({
  item,
  ...props
}: {
  item: MainItemType
  className?: string
}) => (
  <NavigationMenu.Item {...props} className={cn('list-none', props.className)}>
    <NavigationMenu.Link
      render={
        <LinkItem className={desktopLinkClassName} item={item}>
          {item.text}
        </LinkItem>
      }
    />
  </NavigationMenu.Item>
)

const MobileNavigationMenuLinkItem = ({
  item,
  ...props
}: {
  item: MainItemType
  className?: string
}) => (
  <LinkItem className={cn(mobileLinkClassName, props.className)} item={item}>
    {item.icon}
    {item.text}
  </LinkItem>
)

import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import App from './App.jsx'
import CareerPage from './components/CareerPage.jsx'
import JourneyPage from './components/JourneyPage.jsx'
import ImpactReportPage from './components/ImpactReportPage.jsx'

const pages = {
  home: App,
  about: App,
  'what-we-build': App,
  catalogue: App,
  contact: App,
  career: CareerPage,
  journey: JourneyPage,
  impact: ImpactReportPage,
}

export function renderPage(route) {
  const Page = pages[route]
  if (!Page) throw new Error('Unknown route ' + route)
  return renderToStaticMarkup(Page === App ? <Page section={route} /> : <Page />)
}

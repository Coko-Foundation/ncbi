import React from 'react'
import styled from 'styled-components'
import Twitter from '../../../../client/public/twitter-logo.png'
import Facebook from '../../../../client/public/facebook-logo.png'
import Youtube from '../../../../client/public/youtube-logo.png'
import Linkedin from '../../../../client/public/linkedin-logo.png'
import Github from '../../../../client/public/github-logo.png'
import Rss from '../../../../client/public/rss-logo.png'

import TwitterW from '../../../../client/public/twitter-white.png'
import FacebookW from '../../../../client/public/facebook-white.png'
import YoutubeW from '../../../../client/public/youtube-white.png'
import Device from '../../common/responsiveDevices'

const Wrapper = styled.div`
  display: block;
  width: 100%;
  display: flex;
  flex-direction: column;
  margin-bottom: 0;
`
const ContactSection = styled.div`
  width: 100%;
  height: 36px;
  display: table;
  background-color: #205493;
  text-align: center;
`
const Contact = styled.p`
  vertical-align: middle;
  line-height: 0;
  font-size: 16pt;
  color: #ffffff;
  font-style: normal;
`

const SocialSection = styled.div`
  display: flex;
  padding: 24px 46px;
  flex-direction: row;
  background-color: #f1f1f1;
`
const SocialIconWrapper = styled.div`
  flex-grow: 1;
  height: 36px;
  text-align: center;
`
const SocialIcon = styled.img`
  flex-grow: 1;
  height: 100%;
`

const FooterSection = styled.div`
  padding: 26px;
  @media ${Device.tablet} {
    flex-direction: row;
    padding: 56px 96px 12px 96px;
  }
  background-color: #205493;
`
const FooterMenuWrapper = styled.div`
  width: 100%;
  margin-bottom: 36px;
  display: flex;
  flex-direction: column;
  @media ${Device.tablet} {
    flex-direction: row;
  }
`
const FooterMenu = styled.div`
  flex-grow: 1;
`
const FollowNlm = styled.p`
  line-height: 0;
  font-size: 12pt;
  color: #ffffff;
  font-style: normal;
`
const SmallIconWrapper = styled.div`
  flex-grow: 1;
  height: 42px;
`
const SmallIcon = styled.img`
  flex-grow: 1;
  height: 36px;
  padding: 6px;
`
const FooterNotes = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  background-color: #205493;
`
const MenuElement = styled.p`
  margin: 0 0 6px 0;
  color: #ffffff;
`
const Footer = () => {
  return (
    <Wrapper>
      <ContactSection>
        <Contact>CONTACT NCBI ON</Contact>
      </ContactSection>
      <SocialSection>
        <SocialIconWrapper>
          <SocialIcon alt="Twitter logo" src={Twitter} />
        </SocialIconWrapper>
        <SocialIconWrapper>
          <SocialIcon alt="Linkedin logo" src={Linkedin} />
        </SocialIconWrapper>
        <SocialIconWrapper>
          <SocialIcon alt="Youtube logo" src={Youtube} />
        </SocialIconWrapper>
        <SocialIconWrapper>
          <SocialIcon alt="Facebook logo" src={Facebook} />
        </SocialIconWrapper>
        <SocialIconWrapper>
          <SocialIcon alt="Github logo" src={Github} />
        </SocialIconWrapper>
        <SocialIconWrapper>
          <SocialIcon alt="Rss logo" src={Rss} />
        </SocialIconWrapper>
      </SocialSection>
      <FooterSection>
        <FooterMenuWrapper>
          <FooterMenu>
            <FollowNlm>Follow NLM</FollowNlm>
            <SmallIconWrapper>
              <SmallIcon
                alt="Facebook logo"
                src={FacebookW}
                style={{ paddingLeft: 0 }}
              />
              <SmallIcon alt="Twitter logo" src={TwitterW} />
              <SmallIcon
                alt="Youtube logo"
                src={YoutubeW}
                style={{ paddingRight: 0 }}
              />
            </SmallIconWrapper>
          </FooterMenu>
          <FooterMenu>
            <MenuElement>National Library of Medicine</MenuElement>
            <MenuElement>8600 Rockville Pike</MenuElement>
            <MenuElement>Bethesda, MD, 20894</MenuElement>
          </FooterMenu>
          <FooterMenu>
            <MenuElement>Copyright</MenuElement>
            <MenuElement>FOIA</MenuElement>
            <MenuElement>Privacy</MenuElement>
          </FooterMenu>
          <FooterMenu>
            <MenuElement>Help</MenuElement>
            <MenuElement>Accessibility</MenuElement>
            <MenuElement>Careers</MenuElement>
          </FooterMenu>
        </FooterMenuWrapper>
        <FooterNotes>
          <MenuElement style={{ textAlign: 'center' }}>
            NLM | NIH | HHS | USA.gov
          </MenuElement>
        </FooterNotes>
      </FooterSection>
    </Wrapper>
  )
}
export default Footer

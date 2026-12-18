import React, { useState } from 'react';
import { SipanduProvider, useSipandu } from './context/SipanduContext';
import { AppScreen } from './types/sipandu';
import {
  AppBottomNavBar,
  AppTopHeader,
  ToastBanner,
} from './components/CommonComponents';
import { AppSideDrawer } from './components/AppSideDrawer';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { HomeScreen } from './screens/HomeScreen';
import { CreateComplaintScreen } from './screens/CreateComplaintScreen';
import { TrackComplaintScreen } from './screens/TrackComplaintScreen';
import { ComplaintListScreen } from './screens/ComplaintListScreen';
import { DashboardEvaluasiScreen } from './screens/DashboardEvaluasiScreen';
import { HospitalInfoScreen } from './screens/HospitalInfoScreen';
import { EditProfileScreen } from './screens/EditProfileScreen';
import { SecurityCenterDialog } from './screens/SecurityCenterDialog';
import { ThemeSettingsDialog } from './screens/ThemeSettingsDialog';

const MainAppShell: React.FC = () => {
  const {
    currentScreen,
    navigateTo,
    navigateBack,
    userProfile,
    updateUserProfile,
    userComplaints,
    filteredComplaints,
    searchFilter,
    setSearchFilter,
    categoryFilter,
    setCategoryFilter,
    bulanTahunFilter,
    setBulanTahunFilter,
    archiveTabFilter,
    setArchiveTabFilter,
    availableBulanTahunList,
    dashboardStats,
    pivotData,
    selectedTicketNumber,
    selectedComplaint,
    selectedDiscussions,
    trackingInput,
    setTrackingInput,
    selectTicket,
    chatMessageInput,
    setChatMessageInput,
    isSendingReply,
    sendDiscussionMessage,
    formState,
    updateForm,
    resetForm,
    submitComplaint,
    submitSatisfactionSurvey,
    cooldownRemainingMillis,
    isSyncingFeed,
    refreshFeed,
    syncWithAppsScript,
    runAutomation,
    themeMode,
    setThemeMode,
    colorPalette,
    setColorPalette,
    isScreenPrivacyEnabled,
    toggleScreenPrivacy,
    securityAuditReport,
    refreshSecurityAudit,
    toastMessage,
    showToast,
  } = useSipandu();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showSecurityCenterDialog, setShowSecurityCenterDialog] = useState(false);
  const [showThemeSettingsDialog, setShowThemeSettingsDialog] = useState(false);

  const showChrome =
    currentScreen !== AppScreen.WELCOME && currentScreen !== AppScreen.EDIT_PROFILE;

  return (
    <div
      className={`flex min-h-dvh flex-col ${
        isScreenPrivacyEnabled ? 'privacy-shield-active' : ''
      }`}
      style={{
        backgroundColor: 'var(--md-background)',
        color: 'var(--md-on-surface)',
      }}
    >
      {showChrome && (
        <AppTopHeader
          userProfile={userProfile}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onReturnToWelcome={() => navigateTo(AppScreen.WELCOME)}
          onOpenProfile={() => navigateTo(AppScreen.EDIT_PROFILE)}
          onOpenSecurityCenter={() => {
            refreshSecurityAudit();
            setShowSecurityCenterDialog(true);
          }}
        />
      )}

      <main className="flex-1">
        {currentScreen === AppScreen.WELCOME && (
          <WelcomeScreen
            onEnterApp={() => navigateTo(AppScreen.HOME)}
            onOpenInfo={() => navigateTo(AppScreen.HOSPITAL_INFO)}
            onOpenSecurityCenter={() => {
              refreshSecurityAudit();
              setShowSecurityCenterDialog(true);
            }}
          />
        )}

        {currentScreen === AppScreen.HOME && (
          <div className="mx-auto w-full max-w-[840px]">
            <HomeScreen
              complaints={userComplaints}
              onNavigate={navigateTo}
              onSelectComplaint={selectTicket}
              onPrefillComplaint={(cat, loc, title) => {
                updateForm({
                  category: cat,
                  ...(loc ? { location: loc } : {}),
                  ...(title ? { title } : {}),
                });
                navigateTo(AppScreen.CREATE_COMPLAINT);
              }}
              isSyncingFeed={isSyncingFeed}
              onRefreshFeed={() =>
                refreshFeed((_, msg) => showToast(msg))
              }
              onShowToast={showToast}
            />
          </div>
        )}

        {currentScreen === AppScreen.DASHBOARD_EVALUASI && (
          <DashboardEvaluasiScreen
            stats={dashboardStats}
            pivotRows={pivotData.rows}
            grandPivot={pivotData.grandRow}
            onSyncData={syncWithAppsScript}
            onRunAutomation={runAutomation}
            onShowToast={showToast}
          />
        )}

        {currentScreen === AppScreen.CREATE_COMPLAINT && (
          <CreateComplaintScreen
            formState={formState}
            onFormChange={updateForm}
            onSubmit={(cb) => submitComplaint(cb)}
            onNavigate={navigateTo}
            onResetForm={resetForm}
            cooldownRemainingMillis={cooldownRemainingMillis}
            onShowToast={showToast}
          />
        )}

        {(currentScreen === AppScreen.TRACK_TICKET ||
          currentScreen === AppScreen.COMPLAINT_DETAIL) && (
          <TrackComplaintScreen
            complaint={selectedComplaint}
            discussions={selectedDiscussions}
            trackingInput={trackingInput}
            onInputChange={setTrackingInput}
            onSearchTicket={selectTicket}
            chatInput={chatMessageInput}
            onChatInputChange={setChatMessageInput}
            onSendMessage={(isStaff) =>
              sendDiscussionMessage(isStaff, (_, msg) => showToast(msg))
            }
            isSendingReply={isSendingReply}
            availableTickets={userComplaints.slice(0, 5).map((c) => c.ticketNumber)}
            onSubmitRating={(rating, review) => {
              if (selectedTicketNumber) {
                submitSatisfactionSurvey(selectedTicketNumber, rating, review);
              }
            }}
            onShowToast={showToast}
          />
        )}

        {currentScreen === AppScreen.MY_COMPLAINTS && (
          <ComplaintListScreen
            complaints={filteredComplaints}
            searchQuery={searchFilter}
            onSearchChange={setSearchFilter}
            selectedCategory={categoryFilter}
            onCategorySelect={setCategoryFilter}
            selectedBulanTahun={bulanTahunFilter}
            onBulanTahunSelect={setBulanTahunFilter}
            availableBulanTahunList={availableBulanTahunList}
            archiveTabFilter={archiveTabFilter}
            onArchiveTabChange={setArchiveTabFilter}
            onSelectComplaint={selectTicket}
            onNavigate={navigateTo}
            isSyncingFeed={isSyncingFeed}
            onRefreshFeed={() => refreshFeed((_, msg) => showToast(msg))}
          />
        )}

        {currentScreen === AppScreen.HOSPITAL_INFO && (
          <HospitalInfoScreen
            onOpenSecurityCenter={() => {
              refreshSecurityAudit();
              setShowSecurityCenterDialog(true);
            }}
            onShowToast={showToast}
          />
        )}

        {currentScreen === AppScreen.EDIT_PROFILE && (
          <EditProfileScreen
            profile={userProfile}
            onSaveProfile={updateUserProfile}
            onNavigateBack={() => {
              if (!navigateBack()) {
                navigateTo(AppScreen.HOME);
              }
            }}
            onNavigateHome={() => navigateTo(AppScreen.WELCOME)}
            onShowToast={showToast}
          />
        )}
      </main>

      {showChrome && (
        <AppBottomNavBar
          currentScreen={currentScreen}
          onNavigate={navigateTo}
        />
      )}

      <AppSideDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        currentScreen={currentScreen}
        userProfile={userProfile}
        userComplaintCount={userComplaints.length}
        onNavigate={(screen) => {
          setIsDrawerOpen(false);
          navigateTo(screen);
        }}
        onOpenEditProfile={() => {
          setIsDrawerOpen(false);
          navigateTo(AppScreen.EDIT_PROFILE);
        }}
        onOpenSecurityCenter={() => {
          setIsDrawerOpen(false);
          refreshSecurityAudit();
          setShowSecurityCenterDialog(true);
        }}
        onOpenThemeSettings={() => {
          setIsDrawerOpen(false);
          setShowThemeSettingsDialog(true);
        }}
      />

      {showSecurityCenterDialog && (
        <SecurityCenterDialog
          auditReport={securityAuditReport}
          isScreenPrivacyEnabled={isScreenPrivacyEnabled}
          onToggleScreenPrivacy={(enabled) => {
            toggleScreenPrivacy(enabled);
            showToast(
              enabled
                ? 'Mode Privasi Layar diaktifkan.'
                : 'Mode Privasi Layar dimatikan.'
            );
          }}
          onRefreshAudit={() => {
            refreshSecurityAudit();
            showToast('Audit perlindungan siber diperbarui.');
          }}
          onDismiss={() => setShowSecurityCenterDialog(false)}
        />
      )}

      {showThemeSettingsDialog && (
        <ThemeSettingsDialog
          currentThemeMode={themeMode}
          currentColorPalette={colorPalette}
          onSelectThemeMode={setThemeMode}
          onSelectColorPalette={setColorPalette}
          onDismiss={() => setShowThemeSettingsDialog(false)}
        />
      )}

      <ToastBanner message={toastMessage} />
    </div>
  );
};

export default function App() {
  return (
    <SipanduProvider>
      <MainAppShell />
    </SipanduProvider>
  );
}

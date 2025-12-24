export enum LanguageListEnum {
    ru = "ru",
    en = "en",
    zh = "zh"
}

export type LocalizationStringsType =
    | "Registration" | "Welcome" | "Reset" | "Register" | "LogIn" | "ChoosingAMethod"
    | "EmailLogIn" | "TelegramLogIn" | "Back" | "CodeConfirmation" | "CodeSent"
    | "Confirmation" | "Continuation" | "RegistrationUser" | "Email" | "Telegram"
    | "Device" | "ConfirmationCode" | "RepeatCode" | "RepeatCodeVia" | "EmailLogin"
    | "TelegramLogin" | "InputEmail" | "InputTelegram" | "LengthID" | "CorrectEmail"
    | "FPM" | "SF" | "GUM" | "IST" | "MM" | "DPM" | "IST-23-1b" | "IST-23-2b" | "IST-23-3b"
    | "Teacher" | "Student" | "Postgraduate" | "FirstName" | "LastName" | "MiddleName"
    | "Faculty" | "Course" | "Specialty" | "Status" | "YearOfAdmission" | "GroupNumber"
    | "EducationLevel"
    | "UniversityDataLoadError" | "SelectGroupError" | "RegistrationError"
    | "RegistrationSuccess" | "RegistrationSuccessMessage" | "SelectedGroup"
    | "CheckCodeError" | "ResendCodeError" | "SendCodeError"
    | "TelegramBotError"
    /* Schedule */
    | "ScheduleGroupLabel" | "Today" | "Calendar" | "WeekLabel" | "EmptySlots"
    | "NoLessons" | "TodayBadge"
    | "DayMonday" | "DayTuesday" | "DayWednesday" | "DayThursday" | "DayFriday" | "DaySaturday"
    | "SearchLesson" | "SearchProfessor" | "Profile" | "UploadSchedule"
    | "TelegramBotError" | "Faculty" | "Course" | "Specialty" | "Status" | "YearOfAdmission" | "GroupNumber" | "EducationLevel" | "ChatWithTeacher" | "AtLeastTwoOptions" | "CreatePoll" | "SelectPollType" | "SingleChoice" | "MultipleChoice" | "QuizMode"
    | "CorrectAnswer" | "SelectCorrectOption" | "Option" | "Question" | "EnterQuestion"
    | "AnswerOptions" | "AddAnswer" | "AddOption" | "AdditionalInfo" | "OptionalField"
    | "Cancel" | "AtLeastTwoOptions" | "CourseFiles" | "CloseFilesPanel" | "AllFiles" | "Download" | "WriteMessage" | "AttachFile" | "Emoji" | "Document"
    | "AttachedFiles" | "Poll" | "Vote"



type LanguageModelType = {
    translation: { [key in LocalizationStringsType]?: string; };
    name: string;
};

export type ResourcesType = {
    [key in LanguageListEnum]: LanguageModelType;
};




import React, { useState } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Box from '@ui/Box/Box';
import Text from '@ui/Text/Text';
import { Signup, SignupVerify, changePassword } from "@App/api/login";
import { showToast } from "@App/services/displayErrorService";

import Layout from '@App/shared/components/Layout';
import style from 'pages/changePass.module.scss';
import { useRouter } from "next/router";
import { BYPASS_VALIDATION } from "@App/devBypass";



import { GoEye } from 'react-icons/go';
import { IoIosEyeOff } from 'react-icons/io';

const ChangePasswordForm = () => {
    const [showOldPass, setShowOldPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);

    const [errorMessage, setErrorMessage] = useState<string>('');
    const [successMessage, setSuccessMessage] = useState<string>('')
    const [loading, setLoading] = useState(false);
    const toggleOldPassword = () => setShowOldPass(!showOldPass);
    const toggleNewPassword = () => setShowNewPass(!showNewPass);
    const toggleConfirmPassword = () => setShowConfirmPass(!showConfirmPass);
    const router = useRouter();

    const handleKeyPress = (event: any, handleSubmit: any) => {
        if (event.key === 'Enter') {
            handleSubmit();
        }
    };

    const changePassSchema = Yup.object().shape({
        oldPassword: Yup.string()
            .required('Old Password is required'),
        newPassword: Yup.string()
            .min(6, 'New Password must be at least 6 characters long')
            .required('New Password is required'),
        confirmPassword: Yup.string()
            .oneOf([Yup.ref('newPassword'), null], 'Password must match')
            .required('Confirm Password is required'),
    });

    const ChangePasswordApi = async (val: any) => {
        try {

            const obj: any = {
                old_password: val?.oldPassword,
                confirmPassword: val?.confirmPassword,
                password: val?.newPassword,
            };


            const result: any = await changePassword(obj);
            if (result?.data?.code === 200) {
                setLoading(false);

                showToast("success", result?.data?.msg);
                return result?.data

            } else {
                setLoading(false);
                return null
            }
        } catch (error) {
            setLoading(false);
            console.log(error);
        }
    };

    const handleSubmitForm = async (values: any, actions: any) => {
       // LOCAL ONLY: skip the change-password API
       if (BYPASS_VALIDATION) {
        actions.resetForm();
        router.push("/");
        return;
       }
       let passwordBody:any = await ChangePasswordApi(values);
       if(passwordBody){
        actions.resetForm();
        router.push("/");
       }
       
    };



    return (
        <Layout>
            <Formik
                initialValues={{ oldPassword: '', newPassword: '', confirmPassword: '' }}
                validationSchema={BYPASS_VALIDATION ? undefined : changePassSchema}
                onSubmit={handleSubmitForm}
            >
                {({
                    values,
                    handleChange,
                    handleBlur,
                    handleSubmit,
                    isSubmitting,
                    errors,
                    touched,
                    setFieldValue,
                    submitCount,
                }) => (
                    <Box className={style.changePasswordContainer}>
                        <Box className={`mt-3 ${style.text}`}>
                            <Text size={"h3"} >Change Password !!</Text>
                        </Box>

                        <Box className={` ${style.inputBox}`}>
                            <label>Old Password:</label>
                            <Box className={`${style.passIcon}`}>

                                {showOldPass ? (
                                    <GoEye className={`${style.goEye}`} onClick={toggleOldPassword} />
                                ) : (
                                    <IoIosEyeOff className={`${style.goEye}`} onClick={toggleOldPassword} />
                                )}


                                < input
                                    className={`form-control bg-body rounded  ${style.inputField} ${errors.oldPassword && touched.oldPassword ? 'is-invalid' : ''}`}
                                    type={showOldPass ? 'text' : 'password'}
                                    id="oldPassword"
                                    value={values.oldPassword}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    onKeyDown={(event) => handleKeyPress(event, handleSubmit)}
                                />


                            </Box>
                            {errors.oldPassword && touched.oldPassword && (
                                <p className={style.changePasswordMessage} >{errors.oldPassword}</p>
                            )}
                        </Box>

                        <Box className={` ${style.inputBox}`}>
                            <label>New Password:</label>
                            <Box className={`${style.passIcon}`}>
                                {showNewPass ? (
                                    <GoEye className={`${style.goEye}`} onClick={toggleNewPassword} />
                                ) : (
                                    <IoIosEyeOff className={`${style.goEye}`} onClick={toggleNewPassword} />
                                )}
                                <input
                                    className={`form-control bg-body rounded ${style.inputField} ${errors.newPassword && touched.newPassword ? 'is-invalid' : ''}`}
                                    type={showNewPass ? 'text' : 'password'}
                                    id="newPassword"
                                    value={values.newPassword}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    onKeyDown={(event) => handleKeyPress(event, handleSubmit)}
                                />

                            </Box>
                            {errors.newPassword && touched.newPassword && (
                                <p className={style.changePasswordMessage} >{errors.newPassword}</p>

                            )}
                        </Box>

                        <Box className={` ${style.inputBox}`}>
                            <label>Confirm Password:</label>
                            <Box className={`${style.passIcon}`}>
                                {showConfirmPass ? (
                                    <GoEye className={`${style.goEye}`} onClick={toggleConfirmPassword} />
                                ) : (
                                    <IoIosEyeOff className={`${style.goEye}`} onClick={toggleConfirmPassword} />
                                )}
                                <input
                                    className={`form-control bg-body rounded ${style.inputField} ${errors.confirmPassword && touched.confirmPassword ? 'is-invalid' : ''}`}
                                    type={showConfirmPass ? 'text' : 'password'}
                                    id="confirmPassword"
                                    value={values.confirmPassword}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    onKeyDown={(event) => handleKeyPress(event, handleSubmit)}
                                />

                            </Box>
                            {errors.confirmPassword && touched.confirmPassword && (
                                <p className={style.changePasswordMessage} >{errors.confirmPassword}</p>
                            )}
                        </Box>
                        <Box className={`pt-4 pb-2 text-center`}>
                            <button
                                type="submit"
                                className={`${style.loginButtons} p-0`}
                                onClick={() => !isSubmitting && handleSubmit()

                                }
                            >
                                <Box>
                                    <Box className={`px-5 my-auto ${style.loginButtonHeading}`}>
                                        Change Password
                                    </Box>
                                </Box>
                            </button>
                        </Box>
                    </Box>
                )}
            </Formik>
        </Layout >

    );
};

export default ChangePasswordForm;
